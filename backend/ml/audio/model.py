"""
M4HDeepGuard - Audio deepfake/voice-clone classifier architecture.
Convolutional feature extraction over mel-spectrogram input -> binary head.

In placeholder mode, weights are randomly initialized; production mode loads
the trained spectrogram CNN checkpoint from the audio folder.
"""
import os
import tensorflow as tf
from functools import lru_cache
from tensorflow.keras import layers, models

from ml.audio.preprocessing import MEL_TIME_STEPS, N_MELS


def build_audio_model():
    """Build the same spectrogram CNN used by the inserted training notebook."""
    model = models.Sequential(name="m4hdeepguard_audio_detector")
    model.add(layers.Reshape((N_MELS, MEL_TIME_STEPS, 1), input_shape=(N_MELS, MEL_TIME_STEPS)))
    model.add(layers.Conv2D(64, (3, 3), padding="same", activation="relu"))
    model.add(layers.Conv2D(64, (3, 3), padding="same", activation="relu"))
    model.add(layers.MaxPool2D((2, 2)))
    model.add(layers.Conv2D(128, (3, 3), padding="same", activation="relu"))
    model.add(layers.Conv2D(128, (3, 3), padding="same", activation="relu"))
    model.add(layers.MaxPool2D((2, 2)))
    model.add(layers.Flatten())
    model.add(layers.Dense(256, activation="relu"))
    model.add(layers.Dense(256, activation="relu"))
    model.add(layers.Dense(1, activation="sigmoid"))
    return model


@lru_cache(maxsize=8)
def _load_audio_model(weights_path, placeholder_mode):
    if weights_path and not placeholder_mode:
        return tf.keras.models.load_model(weights_path, compile=False)
    return build_audio_model()


class AudioModelWrapper:
    def __init__(self, weights_path=None, placeholder_mode=True):
        self.placeholder_mode = placeholder_mode
        if weights_path is None and not placeholder_mode:
            weights_path = os.path.join(os.path.dirname(__file__), "deepfake_audio_detector.h5")
        if not placeholder_mode and not os.path.exists(weights_path):
            raise FileNotFoundError(f"Trained audio model not found at: {weights_path}")
        self.model = _load_audio_model(weights_path, placeholder_mode)

    def predict_batch(self, spectrogram_batch):
        """spectrogram_batch: shape (1, 128, 87) -> fake probability float."""
        probability = float(self.model(spectrogram_batch, training=False).numpy()[0][0])
        return probability
