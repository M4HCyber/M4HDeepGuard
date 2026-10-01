"""
Tests for the actual ML detection pipeline (VideoDetector / AudioDetector).

These exercise real TensorFlow/OpenCV/Librosa code paths against small
synthetic media files generated on the fly, so no external test fixtures
or datasets are required. They run in placeholder mode (no trained
weights) — the goal is to confirm the pipeline runs end-to-end and returns
a well-formed result, not to assert on prediction accuracy.
"""
import os
import subprocess
import wave

import numpy as np
import pytest

cv2 = pytest.importorskip("cv2", reason="opencv not installed in this environment")
pytest.importorskip("tensorflow", reason="tensorflow not installed in this environment")
pytest.importorskip("librosa", reason="librosa not installed in this environment")
imageio_ffmpeg = pytest.importorskip("imageio_ffmpeg", reason="imageio-ffmpeg not installed in this environment")


class _StaticModelVersionRepo:
    """No active version -> detectors run fully in placeholder mode."""

    def get_active(self, model_type):
        return None


@pytest.fixture(scope="module")
def synthetic_video_path(tmp_path_factory):
    path = tmp_path_factory.mktemp("media") / "test_video.mp4"
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(str(path), fourcc, 24.0, (320, 240))
    for i in range(48):  # 2 seconds at 24fps
        frame = np.zeros((240, 320, 3), dtype=np.uint8)
        frame[:] = (30, 30, 30)
        cx = 160 + int(80 * np.sin(i * 0.1))
        cv2.circle(frame, (cx, 120), 40, (200, 180, 160), -1)
        out.write(frame)
    out.release()
    return str(path)


@pytest.fixture(scope="module")
def synthetic_audio_path(tmp_path_factory):
    path = tmp_path_factory.mktemp("media") / "test_audio.wav"
    sr = 16000
    duration = 6
    t = np.linspace(0, duration, sr * duration, endpoint=False)
    signal = 0.3 * np.sin(2 * np.pi * 220 * t) + 0.05 * np.random.randn(len(t))
    signal = np.clip(signal, -1, 1)
    pcm = (signal * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm.tobytes())
    return str(path)


@pytest.fixture(scope="module")
def synthetic_mp3_path(tmp_path_factory, synthetic_audio_path):
    path = tmp_path_factory.mktemp("media") / "test_audio.mp3"
    subprocess.run(
        [
            imageio_ffmpeg.get_ffmpeg_exe(),
            "-nostdin",
            "-loglevel",
            "error",
            "-i",
            synthetic_audio_path,
            "-y",
            str(path),
        ],
        check=True,
        capture_output=True,
    )
    return str(path)


def test_audio_detector_end_to_end(synthetic_audio_path, tmp_path):
    from ml.audio.detector import AudioDetector
    from ml.audio.preprocessing import extract_mel_spectrogram, load_audio

    reports_dir = str(tmp_path / "reports")
    os.makedirs(reports_dir, exist_ok=True)

    detector = AudioDetector(_StaticModelVersionRepo(), "", placeholder_mode=True)
    result = detector.predict(synthetic_audio_path, reports_dir)
    audio, sr = load_audio(synthetic_audio_path)
    assert extract_mel_spectrogram(audio, sr).shape == (128, 87)

    assert result.verdict in ("authentic", "deepfake")
    assert 0.0 <= result.probability <= 1.0
    assert 0.0 <= result.confidence_score <= 1.0
    assert 0.0 <= result.risk_score <= 100.0
    assert result.inference_time_ms > 0
    if result.mfcc_image_path is not None:
        assert os.path.exists(os.path.join(reports_dir, result.mfcc_image_path))
    assert os.path.exists(os.path.join(reports_dir, result.mfcc_image_path))
    assert len(result.recommendations) > 0
    assert result.raw_model_output["placeholder"] is True


def test_audio_detector_supports_mp3(synthetic_mp3_path, tmp_path):
    from ml.audio.detector import AudioDetector

    reports_dir = str(tmp_path / "reports")
    os.makedirs(reports_dir, exist_ok=True)

    detector = AudioDetector(_StaticModelVersionRepo(), "", placeholder_mode=True)
    result = detector.predict(synthetic_mp3_path, reports_dir)

    assert result.verdict in ("authentic", "deepfake")
    assert result.mfcc_image_path is not None


def test_video_detector_end_to_end(synthetic_video_path, tmp_path):
    from ml.video.detector import VideoDetector

    reports_dir = str(tmp_path / "reports")
    os.makedirs(reports_dir, exist_ok=True)

    detector = VideoDetector(_StaticModelVersionRepo(), "", placeholder_mode=True)
    result = detector.predict(synthetic_video_path, reports_dir)

    assert result.verdict in ("authentic", "deepfake")
    assert 0.0 <= result.probability <= 1.0
    assert 0.0 <= result.confidence_score <= 1.0
    assert 0.0 <= result.risk_score <= 100.0
    assert result.inference_time_ms > 0
    assert result.gradcam_image_path is not None
    assert os.path.exists(os.path.join(reports_dir, result.gradcam_image_path))
    assert result.raw_model_output["framesAnalyzed"] > 0
    assert result.raw_model_output["placeholder"] is True


def test_video_detector_rejects_unreadable_file(tmp_path):
    from ml.video.detector import VideoDetector

    bogus_path = tmp_path / "not_a_video.mp4"
    bogus_path.write_bytes(b"this is not video data")

    detector = VideoDetector(_StaticModelVersionRepo(), "", placeholder_mode=True)
    with pytest.raises(ValueError):
        detector.predict(str(bogus_path), str(tmp_path))