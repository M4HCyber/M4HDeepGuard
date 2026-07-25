"""
M4HDeepGuard - Audio preprocessing: MFCC + Mel spectrogram extraction.
"""
import os
import uuid

import librosa
import numpy as np
import matplotlib
matplotlib.use("Agg")  # headless rendering for server environment
import matplotlib.pyplot as plt
import librosa.display

SAMPLE_RATE = 16000
DURATION_SECONDS = 6  # analysis window
N_MFCC = 40
N_MELS = 128


def load_audio(file_path):
    audio, sr = librosa.load(file_path, sr=SAMPLE_RATE, mono=True, duration=DURATION_SECONDS)
    target_len = SAMPLE_RATE * DURATION_SECONDS
    if len(audio) < target_len:
        audio = np.pad(audio, (0, target_len - len(audio)))
    else:
        audio = audio[:target_len]
    return audio, sr


def extract_mfcc(audio, sr):
    mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
    mfcc = (mfcc - np.mean(mfcc)) / (np.std(mfcc) + 1e-8)
    return mfcc  # shape: (N_MFCC, time_steps)


def extract_mel_spectrogram(audio, sr):
    mel = librosa.feature.melspectrogram(y=audio, sr=sr, n_mels=N_MELS)
    mel_db = librosa.power_to_db(mel, ref=np.max)
    return mel_db  # shape: (N_MELS, time_steps)


def render_mfcc_visualization(mfcc, mel_db, sr, reports_folder):
    """Renders a combined MFCC + Mel spectrogram figure and saves as PNG."""
    fig, axes = plt.subplots(2, 1, figsize=(8, 6))

    librosa.display.specshow(mfcc, sr=sr, x_axis="time", ax=axes[0], cmap="viridis")
    axes[0].set_title("MFCC (Mel-Frequency Cepstral Coefficients)")
    axes[0].set_ylabel("Coefficient")

    librosa.display.specshow(mel_db, sr=sr, x_axis="time", y_axis="mel", ax=axes[1], cmap="magma")
    axes[1].set_title("Mel Spectrogram (dB)")

    fig.tight_layout()

    filename = f"mfcc_{uuid.uuid4().hex}.png"
    output_path = os.path.join(reports_folder, filename)
    fig.savefig(output_path, dpi=120)
    plt.close(fig)
    return filename
