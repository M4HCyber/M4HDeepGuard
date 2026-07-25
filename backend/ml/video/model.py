"""
M4HDeepGuard - Video deepfake classifier architecture.
EfficientNet-B4 backbone (ImageNet-pretrained) as a per-frame feature
extractor, with a temporal aggregation head across sampled frames.

In placeholder mode, the classification head's dense layers are randomly
initialized (not fine-tuned on any deepfake dataset) — see ml/README.md.
"""
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models


def build_video_model(input_shape=(224, 224, 3), num_frames=16):
    """
    Builds: EfficientNetB4 (frame-level features, ImageNet weights) ->
    GlobalAveragePooling -> per-frame embedding -> temporal aggregation
    (Bidirectional LSTM) -> binary classification head.
    """
    backbone = tf.keras.applications.EfficientNetB4(
        include_top=False, weights="imagenet", input_shape=input_shape, pooling="avg"
    )
    backbone.trainable = False  # frozen feature extractor

    frame_input = layers.Input(shape=(num_frames,) + input_shape, name="frames")
    per_frame_features = layers.TimeDistributed(backbone, name="efficientnet_b4_td")(frame_input)

    temporal = layers.Bidirectional(layers.LSTM(128, return_sequences=False))(per_frame_features)
    x = layers.Dense(64, activation="relu")(temporal)
    x = layers.Dropout(0.3)(x)
    output = layers.Dense(1, activation="sigmoid", name="deepfake_probability")(x)

    return models.Model(inputs=frame_input, outputs=output, name="m4hdeepguard_video_detector")


class VideoModelWrapper:
    """Lazily builds/loads the video model and exposes a simple predict interface."""

    def __init__(self, weights_path=None, placeholder_mode=True):
        self.placeholder_mode = placeholder_mode
        self.model = build_video_model()
        if weights_path and not placeholder_mode:
            self.model.load_weights(weights_path)

    def predict_batch(self, frames_batch):
        """frames_batch: shape (1, num_frames, 224, 224, 3) -> probability float."""
        probability = float(self.model.predict(frames_batch, verbose=0)[0][0])
        return probability

    def last_conv_layer_name(self):
        # Deepest conv layer inside the TimeDistributed EfficientNetB4 backbone,
        # used as the Grad-CAM target layer.
        return "top_conv"
