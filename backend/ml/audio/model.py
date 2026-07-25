"""
M4HDeepGuard - Audio deepfake/voice-clone classifier architecture.
CNN feature extraction over MFCC frames -> LSTM temporal modeling -> binary head.

In placeholder mode, weights are randomly initialized (not fine-tuned on any
voice-spoofing dataset) — see ml/README.md.
"""
import tensorflow as tf
from tensorflow.keras import layers, models

from ml.audio.preprocessing import N_MFCC


def build_audio_model(n_mfcc=N_MFCC, time_steps=None):
    """
    Input: (time_steps, n_mfcc) MFCC sequence.
    CNN blocks extract local spectral-temporal patterns; LSTM models
    longer-range temporal dependencies (pitch/formant consistency etc);
    dense head outputs deepfake probability.
    """
    mfcc_input = layers.Input(shape=(time_steps, n_mfcc, 1), name="mfcc_sequence")

    x = layers.Conv2D(32, (3, 3), activation="relu", padding="same")(mfcc_input)
    x = layers.BatchNormalization()(x)
    x = layers.MaxPooling2D((2, 2))(x)

    x = layers.Conv2D(64, (3, 3), activation="relu", padding="same")(x)
    x = layers.BatchNormalization()(x)
    x = layers.MaxPooling2D((2, 2))(x)

    # Reshape (time, freq, channels) -> (time, features) for LSTM
    shape = x.shape
    x = layers.Reshape((shape[1], shape[2] * shape[3]))(x)

    x = layers.Bidirectional(layers.LSTM(64, return_sequences=False))(x)
    x = layers.Dense(32, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    output = layers.Dense(1, activation="sigmoid", name="deepfake_probability")(x)

    return models.Model(inputs=mfcc_input, outputs=output, name="m4hdeepguard_audio_detector")


class AudioModelWrapper:
    def __init__(self, weights_path=None, placeholder_mode=True, time_steps=188):
        self.placeholder_mode = placeholder_mode
        self.model = build_audio_model(time_steps=time_steps)
        if weights_path and not placeholder_mode:
            self.model.load_weights(weights_path)

    def predict_batch(self, mfcc_batch):
        """mfcc_batch: shape (1, time_steps, n_mfcc, 1) -> probability float."""
        probability = float(self.model.predict(mfcc_batch, verbose=0)[0][0])
        return probability
