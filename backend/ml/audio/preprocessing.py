"""
M4HDeepGuard - Audio preprocessing: MFCC + Mel spectrogram extraction.
"""
import os
import shutil
import subprocess
import tempfile
import uuid

import librosa
import numpy as np

SAMPLE_RATE = 22050
DURATION_SECONDS = 2
N_FFT = 2048
HOP_LENGTH = 512
N_MELS = 128
MEL_TIME_STEPS = 87


def _ffmpeg_executable():
    executable = shutil.which("ffmpeg")
    if executable:
        return executable

    try:
        import imageio_ffmpeg
    except ImportError as exc:
        raise RuntimeError("FFmpeg is required to process MP3 files.") from exc

    return imageio_ffmpeg.get_ffmpeg_exe()


def load_audio(file_path):
    if os.path.splitext(file_path)[1].lower() == ".mp3":
        with tempfile.TemporaryDirectory() as temp_dir:
            converted_path = os.path.join(temp_dir, "converted.wav")
            subprocess.run(
                [
                    _ffmpeg_executable(),
                    "-nostdin",
                    "-loglevel",
                    "error",
                    "-i",
                    file_path,
                    "-t",
                    str(DURATION_SECONDS),
                    "-ac",
                    "1",
                    "-ar",
                    str(SAMPLE_RATE),
                    "-y",
                    converted_path,
                ],
                check=True,
                capture_output=True,
            )
            audio, sr = librosa.load(
                converted_path, sr=SAMPLE_RATE, mono=True, duration=DURATION_SECONDS
            )
    else:
        audio, sr = librosa.load(file_path, sr=SAMPLE_RATE, mono=True, duration=DURATION_SECONDS)
    target_len = SAMPLE_RATE * DURATION_SECONDS
    if len(audio) < target_len:
        audio = np.pad(audio, (0, target_len - len(audio)))
    else:
        audio = audio[:target_len]
    return audio, sr


def extract_mfcc(audio, sr):
    # Kept as a compatibility alias for callers that still use the old name.
    return extract_mel_spectrogram(audio, sr)


def extract_mel_spectrogram(audio, sr):
    mel = librosa.feature.melspectrogram(
        y=audio,
        sr=sr,
        n_fft=N_FFT,
        hop_length=HOP_LENGTH,
        n_mels=N_MELS,
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)
    if mel_db.shape[1] < MEL_TIME_STEPS:
        mel_db = np.pad(mel_db, ((0, 0), (0, MEL_TIME_STEPS - mel_db.shape[1])))
    return mel_db[:, :MEL_TIME_STEPS]


def render_mfcc_visualization(mel_db, sr, reports_folder):
    """Renders the model input mel spectrogram and saves it as a PNG."""
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        import librosa.display
    except ImportError:
        return None

    fig, axis = plt.subplots(1, 1, figsize=(8, 4))

    librosa.display.specshow(mel_db, sr=sr, hop_length=HOP_LENGTH, x_axis="time", y_axis="hz", ax=axis, cmap="magma")
    axis.set_title("Mel Spectrogram")

    fig.tight_layout()

    filename = f"mfcc_{uuid.uuid4().hex}.png"
    output_path = os.path.join(reports_folder, filename)
    fig.savefig(output_path, dpi=120)
    plt.close(fig)
    return filename
