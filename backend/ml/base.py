"""
M4HDeepGuard - Base ML detector interface.
Both VideoDetector and AudioDetector implement predict(file_path) -> DetectionOutput.
"""
import time
from dataclasses import dataclass, field
from typing import Optional, Dict, Any, List


@dataclass
class DetectionOutput:
    verdict: str  # "authentic" | "deepfake"
    probability: float  # probability of being a deepfake, 0-1
    confidence_score: float  # model confidence in its own verdict, 0-1
    risk_score: float  # composite 0-100 score
    inference_time_ms: float
    explanation: str
    recommendations: List[str] = field(default_factory=list)
    gradcam_image_path: Optional[str] = None
    mfcc_image_path: Optional[str] = None
    raw_model_output: Dict[str, Any] = field(default_factory=dict)


class BaseDetector:
    model_type = None  # set by subclass

    def __init__(self, model_version_repo, weights_folder, placeholder_mode):
        self.model_version_repo = model_version_repo
        self.weights_folder = weights_folder
        self.placeholder_mode = placeholder_mode
        self._model = None

    def _active_version(self):
        return self.model_version_repo.get_active(self.model_type)

    def _timed(self, fn):
        start = time.perf_counter()
        result = fn()
        elapsed_ms = (time.perf_counter() - start) * 1000
        return result, elapsed_ms

    @staticmethod
    def _risk_score(probability, confidence):
        """Composite 0-100 risk score: weighted toward probability, tempered by confidence."""
        return round(min(100.0, max(0.0, probability * 100 * (0.6 + 0.4 * confidence))), 1)

    @staticmethod
    def _default_recommendations(verdict):
        if verdict == "deepfake":
            return [
                "Do not act on requests made in this media without independent verification.",
                "Contact the purported sender through a separate, previously-verified channel.",
                "Preserve the original file and this report as evidence if this may be fraud.",
                "Report suspected deepfake-based fraud attempts to your organization's security team.",
            ]
        return [
            "No strong indicators of synthetic manipulation were detected.",
            "Always verify high-stakes requests (financial, credential, or urgent asks) through a second channel.",
            "Re-check media authenticity if context or metadata seems inconsistent.",
        ]

    def predict(self, file_path):
        raise NotImplementedError
