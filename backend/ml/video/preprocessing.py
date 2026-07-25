"""
M4HDeepGuard - Video preprocessing: frame extraction + face detection.
"""
import cv2
import numpy as np

FRAME_SAMPLE_COUNT = 16
FACE_CASCADE_PATH = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"


def extract_sampled_frames(video_path, num_frames=FRAME_SAMPLE_COUNT):
    """Uniformly samples num_frames frames across the video's duration."""
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Could not open video file for frame extraction.")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if total_frames <= 0:
        cap.release()
        raise ValueError("Video contains no readable frames.")

    indices = np.linspace(0, max(total_frames - 1, 0), num=min(num_frames, total_frames), dtype=int)
    frames = []
    for idx in indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx))
        success, frame = cap.read()
        if success:
            frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    cap.release()

    if not frames:
        raise ValueError("Could not extract any frames from video.")
    return frames


def detect_and_crop_faces(frames, target_size=(224, 224)):
    """
    Runs Haar-cascade face detection per frame and returns cropped, resized face
    regions. Falls back to a center-crop of the full frame if no face is found,
    so the pipeline degrades gracefully rather than failing outright.
    """
    face_cascade = cv2.CascadeClassifier(FACE_CASCADE_PATH)
    cropped = []

    for frame in frames:
        gray = cv2.cvtColor(frame, cv2.COLOR_RGB2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))

        if len(faces) > 0:
            x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
            face_crop = frame[y:y + h, x:x + w]
        else:
            h, w = frame.shape[:2]
            side = min(h, w)
            top, left = (h - side) // 2, (w - side) // 2
            face_crop = frame[top:top + side, left:left + side]

        resized = cv2.resize(face_crop, target_size)
        cropped.append(resized.astype(np.float32) / 255.0)

    return np.stack(cropped, axis=0)  # shape: (num_frames, H, W, 3)
