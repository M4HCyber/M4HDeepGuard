"""
M4HDeepGuard - AudioDetector: orchestrates MFCC/Mel extraction,
CNN-LSTM inference, and MFCC visualization for explainability.
"""
import numpy as np

from ml.base import BaseDetector, DetectionOutput
from ml.audio.preprocessing import load_audio, extract_mfcc, extract_mel_spectrogram, render_mfcc_visualization
from ml.audio.model import AudioModelWrapper
from models.system import ModelType

DEEPFAKE_THRESHOLD = 0.5


class AudioDetector(BaseDetector):
    model_type = ModelType.AUDIO_CNN_LSTM

    def _load_model(self, time_steps):
        version = self._active_version()
        weights_path = version.weights_path if (version and not self.placeholder_mode) else None
        return AudioModelWrapper(weights_path=weights_path, placeholder_mode=self.placeholder_mode, time_steps=time_steps)

    def predict(self, file_path, reports_folder):
        def _run():
            audio, sr = load_audio(file_path)
            mfcc = extract_mfcc(audio, sr)
            mel_db = extract_mel_spectrogram(audio, sr)

            time_steps = mfcc.shape[1]
            model_wrapper = self._load_model(time_steps)

            # (n_mfcc, time) -> (1, time, n_mfcc, 1) to match model input
            mfcc_input = np.expand_dims(np.expand_dims(mfcc.T, axis=0), axis=-1)
            probability = model_wrapper.predict_batch(mfcc_input)

            mfcc_filename = render_mfcc_visualization(mfcc, mel_db, sr, reports_folder)
            return probability, mfcc_filename

        (probability, mfcc_filename), elapsed_ms = self._timed(_run)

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
            mfcc_image_path=mfcc_filename,
            raw_model_output={
                "placeholder": self.placeholder_mode,
                "deepfakeThreshold": DEEPFAKE_THRESHOLD,
            },
        )

    def _build_explanation(self, verdict, probability):
        base = (
            "Analyzed the audio's MFCC and Mel-spectrogram features using a CNN-LSTM "
            "architecture modeling spectral texture and temporal (pitch/formant) consistency. "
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
