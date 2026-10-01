"""
 M4HDeepGuard - AudioDetector: orchestrates mel-spectrogram extraction,
 CNN inference, and spectrogram visualization for explainability.
"""
import os
import numpy as np

from ml.base import BaseDetector, DetectionOutput
from ml.audio.preprocessing import load_audio, extract_mel_spectrogram, render_mfcc_visualization
from ml.audio.model import AudioModelWrapper
from models.system import ModelType

DEEPFAKE_THRESHOLD = 0.5


class AudioDetector(BaseDetector):
    model_type = ModelType.AUDIO_CNN_LSTM

    def _load_model(self):
        version = self._active_version()
        weights_path = version.weights_path if (version and not self.placeholder_mode) else None
        if weights_path and not os.path.isabs(weights_path):
            weights_path = os.path.join(self.weights_folder, weights_path)
        return AudioModelWrapper(weights_path=weights_path, placeholder_mode=self.placeholder_mode)

    def predict(self, file_path, reports_folder):
        def _run():
            audio, sr = load_audio(file_path)
            mel_db = extract_mel_spectrogram(audio, sr)

            model_wrapper = self._load_model()

            # The training notebook expects (batch, mel_bins, time_steps).
            spectrogram_input = mel_db[np.newaxis, ...]
            probability = model_wrapper.predict_batch(spectrogram_input)

            spectrogram_filename = render_mfcc_visualization(mel_db, sr, reports_folder)
            return probability, spectrogram_filename

        (probability, spectrogram_filename), elapsed_ms = self._timed(_run)

        verdict = "deepfake" if probability >= DEEPFAKE_THRESHOLD else "authentic"
        confidence = abs(probability - 0.5) * 2
        risk_score = self._risk_score(probability, confidence)

        explanation = self._build_explanation(verdict, probability)

        return DetectionOutput(
            verdict=verdict,
            probability=round(probability, 4),
            confidence_score=round(confidence, 4),
            risk_score=risk_score,
            inference_time_ms=round(elapsed_ms, 2),
            explanation=explanation,
            recommendations=self._default_recommendations(verdict),
            mfcc_image_path=spectrogram_filename,
            raw_model_output={
                "placeholder": self.placeholder_mode,
                "modelInputShape": [128, 87],
                "deepfakeThreshold": DEEPFAKE_THRESHOLD,
            },
        )

    def _build_explanation(self, verdict, probability):
        base = (
            "Analyzed a 2-second mel spectrogram using the trained convolutional audio classifier. "
        )
        if verdict == "deepfake":
            base += (
                f"The model assigned a {probability * 100:.1f}% probability that this is a "
                f"synthetic or cloned voice, based on spectral artifacts atypical of natural speech "
                f"production (e.g. unnatural harmonic structure or formant transitions)."
            )
        else:
            base += (
                f"The model assigned a {probability * 100:.1f}% probability of voice synthesis, "
                f"below the detection threshold, with spectral characteristics consistent with "
                f"natural human speech."
            )
        if self.placeholder_mode:
            base += (
                " NOTE: this result was produced by an untrained placeholder model — see the "
                "Model Info panel for details on enabling production-grade detection."
            )
        return base
