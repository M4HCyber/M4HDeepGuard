# M4HDeepGuard — Machine Learning Module

## Current Video Architecture: Xception + LSTM

The video detector uses an **Xception backbone (ImageNet-pretrained) →
per-frame flatten → LSTM temporal aggregation → 2-class softmax**
(`[P(real), P(fake)]`). Faces are located with dlib's HOG detector and
cropped with a 30% padding margin, 15 uniformly-sampled frames per video.
This matches a real trained checkpoint format (`best_model.keras`,
trained externally e.g. via Kaggle) — see "Using a real checkpoint" below.

> The internal `ModelType.VIDEO_EFFICIENTNET_B4` enum name is now a
> historical identifier, not a description of the architecture — renaming
> it would require an Alembic migration to alter the Postgres enum type,
> which wasn't worth the churn for an internal key. If you inspect the
> database directly, "VIDEO_EFFICIENTNET_B4" currently refers to "the video
> model slot," which holds Xception.

The audio detector uses the supplied spectrogram CNN in
`ml/audio/deepfake_audio_detector.h5`. It matches the training notebook:
2-second mono audio at 22,050 Hz, a 128-bin mel spectrogram with 87 time
steps, and a sigmoid output where `0` is real and `1` is fake.

## Important: Placeholder Mode

Until real trained weights are supplied, the detectors run in
**`ML_PLACEHOLDER_MODE`**:

- The real preprocessing pipeline runs in full (frame extraction, face
  crops, MFCC, etc).
- Instead of loading trained weights, an untrained model of the *correct
  architecture* produces the output tensor, and the detector wraps it with
  a clearly-labeled placeholder result (`raw_model_output.placeholder =
  true`) so nothing pretends to be a real verdict.
- Every API response and PDF report generated in this mode carries a
  visible `"placeholder": true` flag and a human-readable notice.

## Using a real checkpoint

`VideoModelWrapper` loads a supplied checkpoint as a **complete saved
model** via `tf.keras.models.load_model(weights_path)`, not just bare
weights. This means:

- Your checkpoint must be saved with `model.save("your_file.keras")` (or
  `.h5`), not `model.save_weights(...)`.
- The checkpoint's own architecture is used directly — it does not need to
  exactly match `build_video_model()` here, since that function only
  constructs the **placeholder** model. If your checkpoint uses a
  different backbone/head, `predict_batch()` and `last_conv_layer_name()`
  in `ml/video/model.py` may need small adjustments (e.g. output shape or
  the Grad-CAM target layer name).
- TensorFlow/Keras version differences between where you trained (e.g.
  Kaggle) and where you deploy (`requirements.txt` pins
  `tensorflow==2.17.0`) can occasionally cause load errors — check the
  training environment's TF version first if `load_model()` fails.

### To go live with a real checkpoint
1. Place the `.keras`/`.h5` file under `MODEL_WEIGHTS_FOLDER`.
2. Insert a `ModelVersion` row (`is_placeholder=False`, `is_active=True`) pointing at the weights path.
3. Set `ML_PLACEHOLDER_MODE=false` in the environment.
4. Test it directly first with `python scripts/test_video_detector.py your_video.mp4 --weights /path/to/best_model.keras` before wiring it through the full app.

No other code changes are required for a checkpoint matching this repo's
current architecture — `VideoDetector` / `AudioDetector` load whichever
weights the active `ModelVersion` row points to.

**For a full walkthrough of training from scratch** — dataset sourcing,
preprocessing, training loops, evaluation metrics, and deployment — see
[`docs/MODEL_TRAINING.md`](../../docs/MODEL_TRAINING.md). That guide was
written for the original EfficientNet-B4 design; if training a new
checkpoint to match the *current* Xception architecture, follow its
structure but substitute the architecture/preprocessing shown in
`ml/video/model.py` and `ml/video/preprocessing.py` here instead.

## Standalone CLI testing

You don't need the full Docker stack (Postgres, Redis, the API) running to
test a detector against a single file. Two scripts under `backend/scripts/`
spin up a throwaway in-memory database and run the real production
`VideoDetector` / `AudioDetector` classes directly:

```bash
cd backend
pip install -r requirements.txt

# Placeholder mode (untrained weights) — proves the pipeline runs end-to-end
python scripts/test_video_detector.py path/to/video.mp4
python scripts/test_audio_detector.py path/to/clip.wav

# With a real trained checkpoint
python scripts/test_video_detector.py path/to/video.mp4 --weights path/to/best_model.keras
python scripts/test_audio_detector.py path/to/clip.wav --weights ml/audio/deepfake_audio_detector.h5
```

Each prints a verdict, probability, confidence, risk score, inference time,
explanation, and saves the Grad-CAM/MFCC visualization image to a temp
directory (path printed at the end) — useful for eyeballing a newly trained
checkpoint before wiring it into the full app via the Admin Panel.
