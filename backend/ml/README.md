# M4HDeepGuard — Machine Learning Module

## Important: Placeholder Mode

This module implements the **full inference pipeline architecture** described in the
spec — frame extraction, face detection, EfficientNet-B4 classification head, Grad-CAM
visualization for video; MFCC/Mel-spectrogram extraction and a CNN-LSTM classification
head for audio.

**It does not ship with real trained deepfake-detection weights.** Producing those
requires training on large labeled deepfake datasets (e.g. FaceForensics++, DFDC, ASVspoof)
on GPU infrastructure, which is outside what can be produced in this environment.

Until real weights are placed at the path configured by `MODEL_WEIGHTS_FOLDER`
(see `backend/core/config.py`), the detectors run in **`ML_PLACEHOLDER_MODE`**:

- The real preprocessing pipeline runs in full (frame extraction, face crops, MFCC, etc).
- Instead of loading trained weights, an untrained model of the *correct architecture*
  produces the output tensor, and the detector wraps it with a clearly-labeled
  placeholder result (`raw_model_output.placeholder = true`) so nothing pretends to be
  a real verdict.
- Every API response and PDF report generated in this mode carries a visible
  `"placeholder": true` flag and a human-readable notice.

### To go live with real detection
1. Train (or license) EfficientNet-B4 weights fine-tuned for deepfake video classification.
2. Train (or license) CNN-LSTM weights fine-tuned for synthetic voice detection on MFCC/Mel features.
3. Place the resulting `.h5`/`SavedModel` files under `MODEL_WEIGHTS_FOLDER`.
4. Insert a `ModelVersion` row (`is_placeholder=False`, `is_active=True`) pointing at the weights path.
5. Set `ML_PLACEHOLDER_MODE=false` in the environment.

No other code changes are required — `VideoDetector` / `AudioDetector` load whichever
weights the active `ModelVersion` row points to.
