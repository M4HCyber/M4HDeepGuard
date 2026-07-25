"""
M4HDeepGuard - VideoDetector: orchestrates frame extraction, face detection,
EfficientNet-B4 + temporal aggregation inference, and Grad-CAM explanation.
"""
import os
import numpy as np

from ml.base import BaseDetector, DetectionOutput
from ml.video.preprocessing import extract_sampled_frames, detect_and_crop_faces
from ml.video.model import VideoModelWrapper
from ml.video.gradcam import compute_gradcam_heatmap, render_gradcam_overlay
from models.system import ModelType

DEEPFAKE_THRESHOLD = 0.5


class VideoDetector(BaseDetector):
    model_type = ModelType.VIDEO_EFFICIENTNET_B4

    def _load_model(self):
        if self._model is not None:
            return self._model
        version = self._active_version()
        weights_path = version.weights_path if (version and not self.placeholder_mode) else None
        self._model = VideoModelWrapper(weights_path=weights_path, placeholder_mode=self.placeholder_mode)
        return self._model

    def predict(self, file_path, reports_folder):
        model_wrapper = self._load_model()

        def _run():
            frames = extract_sampled_frames(file_path)
            face_frames = detect_and_crop_faces(frames)  # (N, 224, 224, 3)
            batch = np.expand_dims(face_frames, axis=0)  # (1, N, 224, 224, 3)
            probability = model_wrapper.predict_batch(batch)

            # Grad-CAM on a single representative (middle) frame for explainability
            mid_idx = len(frames) // 2
            representative_frame = np.expand_dims(face_frames[mid_idx], axis=0)
            heatmap = compute_gradcam_heatmap(
                model_wrapper.model.get_layer("efficientnet_b4_td").layer,
                representative_frame,
                model_wrapper.last_conv_layer_name(),
            )
            gradcam_filename = render_gradcam_overlay(face_frames[mid_idx], heatmap, reports_folder)
            return probability, gradcam_filename, len(frames)

        (probability, gradcam_filename, frame_count), elapsed_ms = self._timed(_run)

        verdict = "deepfake" if probability >= DEEPFAKE_THRESHOLD else "authentic"
        confidence = abs(probability - 0.5) * 2  # distance from decision boundary, scaled to 0-1
        risk_score = self._risk_score(probability, confidence)

        explanation = self._build_explanation(verdict, probability, frame_count)

        return DetectionOutput(
            verdict=verdict,
            probability=round(probability, 4),
            confidence_score=round(confidence, 4),
            risk_score=risk_score,
            inference_time_ms=round(elapsed_ms, 2),
            explanation=explanation,
            recommendations=self._default_recommendations(verdict),
            gradcam_image_path=gradcam_filename,
            raw_model_output={
                "placeholder": self.placeholder_mode,
                "framesAnalyzed": frame_count,
                "deepfakeThreshold": DEEPFAKE_THRESHOLD,
            },
        )

    def _build_explanation(self, verdict, probability, frame_count):
        base = (
            f"Analyzed {frame_count} sampled frames using an EfficientNet-B4 backbone with "
            f"temporal (Bidirectional LSTM) aggregation across the detected face region. "
        )
        if verdict == "deepfake":
            base += (
                f"The model assigned a {probability * 100:.1f}% probability of synthetic manipulation, "
                f"driven by facial-region artifacts highlighted in the Grad-CAM visualization "
                f"(e.g. blending boundaries, texture inconsistency, or unnatural temporal coherence)."
            )
        else:
            base += (
                f"The model assigned a {probability * 100:.1f}% probability of synthetic manipulation, "
                f"below the detection threshold, with no strong artifact patterns found in the "
                f"analyzed facial region across frames."
            )
        if self.placeholder_mode:
            base += (
                " NOTE: this result was produced by an untrained placeholder model — see the "
                "Model Info panel for details on enabling production-grade detection."
            )
        return base
