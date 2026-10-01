"""
M4HDeepGuard - Video deepfake classifier architecture.
Xception backbone (ImageNet-pretrained) as a per-frame feature extractor,
with a temporal LSTM aggregation head across sampled frames.

This matches the architecture of the trained checkpoint (Xception ->
TimeDistributed Flatten -> LSTM -> Dense -> 2-class softmax). If you supply
a real trained checkpoint via ModelVersion, it is loaded as a COMPLETE
saved model (tf.keras.models.load_model), not just weights — this avoids
architecture-mismatch bugs since the checkpoint carries its own graph.

In placeholder mode (no checkpoint supplied), a freshly-built version of
this same architecture is used with a randomly initialized classification
head — see ml/README.md.
"""
import os
import logging
from functools import lru_cache
import tensorflow as tf
from tensorflow.keras import layers, Sequential

logger = logging.getLogger(__name__)

NUM_FRAMES = 15
FAST_FRAME_COUNT = 1


@lru_cache(maxsize=4)
def _load_video_model(weights_path):
    """Load one model per checkpoint and reuse it across Celery tasks."""
    try:
        return tf.keras.models.load_model(weights_path)
    except ValueError as exc:
        logger.warning(
            "Could not deserialize the complete video model (%s). "
            "Rebuilding the known architecture and loading checkpoint weights.",
            exc,
        )
        model = build_video_model(weights=None)
        model.load_weights(weights_path)
        return model


def _build_xception_backbone(input_shape, weights="imagenet"):
    """
    Loads Xception with ImageNet weights. Falls back to random
    initialization if the weights download fails (restrictive
    firewall/proxy/offline environment) rather than crashing outright.
    """
    try:
        return tf.keras.applications.Xception(weights=weights, include_top=False, input_shape=input_shape)
    except Exception as exc:  # noqa: BLE001 - broad on purpose, see docstring
        logger.warning(
            "Could not download ImageNet weights for Xception (%s). Falling back to "
            "random initialization. Video detection results will be meaningless "
            "until real trained weights are supplied.",
            exc,
        )
        return tf.keras.applications.Xception(weights=None, include_top=False, input_shape=input_shape)


def build_video_model(input_shape=(224, 224, 3), num_frames=NUM_FRAMES, weights="imagenet"):
    """
    Builds: Xception (frame-level features, ImageNet weights) -> per-frame
    flatten -> temporal aggregation (LSTM) -> binary classification head
    (2-class softmax: [P(real), P(fake)]).
    """
    base_model = _build_xception_backbone(input_shape, weights=weights)
    base_model.trainable = False  # frozen feature extractor by default

    model = Sequential([
        layers.Input(shape=(num_frames,) + input_shape),
        layers.TimeDistributed(base_model),
        layers.TimeDistributed(layers.Flatten()),
        layers.Dropout(0.4),
        layers.LSTM(128, return_sequences=False),
        layers.Dropout(0.4),
        layers.Dense(64, activation="relu"),
        layers.Dense(2, activation="softmax"),
    ])
    return model


class VideoModelWrapper:
    """
    Loads the trained Xception + LSTM deepfake detection model.
    """

    def __init__(self, weights_path=None, placeholder_mode=False):
        self.placeholder_mode = placeholder_mode

        if weights_path is None:
            weights_path = os.path.join(
                os.path.dirname(os.path.abspath(__file__)),
                "best_model.keras"
            )

        self.weights_path = weights_path
        self._grad_model = None

        if not placeholder_mode:
            if not os.path.exists(weights_path):
                raise FileNotFoundError(
                    f"Trained model not found at: {weights_path}"
                )

            print(f"Loading trained model: {weights_path}")

            self.model = _load_video_model(weights_path)

            print("Trained Xception-LSTM model loaded successfully.")

        else:
            print("WARNING: Placeholder model is being used.")
            self.model = build_video_model()

    def predict_batch(self, frames_batch):
        """
        Fast path accepts five sampled frames and reuses their extracted
        features across the checkpoint's required 15-step temporal head.
        """

        frames_batch = tf.convert_to_tensor(
            frames_batch,
            dtype=tf.float32
        )

        if frames_batch.shape[1] == FAST_FRAME_COUNT and not self.placeholder_mode:
            time_distributed_layers = [
                layer for layer in self.model.layers
                if isinstance(layer, tf.keras.layers.TimeDistributed)
            ]
            if len(time_distributed_layers) < 2:
                raise RuntimeError("Video model is missing its frame feature layers.")
            backbone = time_distributed_layers[0].layer
            flatten = time_distributed_layers[1].layer
            sampled_frames = frames_batch[:, :FAST_FRAME_COUNT]
            batch_size = tf.shape(sampled_frames)[0]
            flattened_frames = tf.reshape(sampled_frames, (-1,) + tuple(sampled_frames.shape[2:]))
            frame_features = flatten(backbone(flattened_frames, training=False))
            features = tf.reshape(frame_features, (batch_size, FAST_FRAME_COUNT, -1))
            features = tf.repeat(features, repeats=NUM_FRAMES // FAST_FRAME_COUNT, axis=1)
            output = features
            for layer in self.model.layers:
                if isinstance(layer, tf.keras.layers.TimeDistributed):
                    continue
                output = layer(output, training=False)
            predictions = output.numpy()
        else:
            if frames_batch.shape[1] == FAST_FRAME_COUNT:
                frames_batch = tf.repeat(frames_batch, repeats=NUM_FRAMES // FAST_FRAME_COUNT, axis=1)
            predictions = self.model(frames_batch, training=False).numpy()

        if predictions.shape[-1] == 2:
            return float(predictions[0][1])

        return float(predictions[0][0])

    def last_conv_layer_name(self):
        return "block14_sepconv2_act"

    def backbone_submodel(self):
        for layer in self.model.layers:
            if isinstance(layer, tf.keras.layers.TimeDistributed):
                return layer.layer

        raise RuntimeError(
            "Could not find Xception backbone inside the model."
        )

    def gradcam_model(self):
        if self._grad_model is None:
            backbone = self.backbone_submodel()
            self._grad_model = tf.keras.models.Model(
                inputs=backbone.input,
                outputs=[backbone.get_layer(self.last_conv_layer_name()).output, backbone.output],
            )
        return self._grad_model
    