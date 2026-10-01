"""
M4HDeepGuard - Video preprocessing: frame extraction + face detection.

Matches the exact preprocessing used to train the deployed Xception-LSTM
checkpoint: dlib HOG face detector, conservative padded crop (30% margin),
15 uniformly-sampled frames per video. If inference preprocessing doesn't
match training preprocessing, accuracy degrades even with correct weights,
so these constants and the crop logic are intentionally kept identical to
the training notebook rather than "improved."
"""
import cv2
import numpy as np
import dlib

FRAME_SAMPLE_COUNT = 15
PADDING_FACTOR = 1.3

_face_detector = dlib.get_frontal_face_detector()


def extract_sampled_frames(video_path, num_frames=FRAME_SAMPLE_COUNT):
    """Uniformly samples num_frames frames across the video's duration."""
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Could not open video file for frame extraction.")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if total_frames <= 0:
        cap.release()
        raise ValueError("Video contains no readable frames.")

    step = max(total_frames // num_frames, 1)
    frames = []
    for i in range(num_frames):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i * step)
        success, frame = cap.read()
        if not success:
            break
        frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    cap.release()

    if not frames:
        raise ValueError("Could not extract any frames from video.")
    return frames


def detect_and_crop_faces(frames, target_size=(224, 224), padding_factor=PADDING_FACTOR):
    """
    Runs dlib's HOG face detector per frame and returns conservatively
    padded, resized face crops. If no face is found (or the crop is
    degenerate), falls back to resizing the full frame — matching the
    training notebook's fallback exactly, rather than a center-crop.
    """
    cropped = []

    for frame in frames:
        gray = cv2.cvtColor(frame, cv2.COLOR_RGB2GRAY)
        faces = _face_detector(gray)
        frame_h, frame_w = frame.shape[:2]

        used_face_crop = False
        if len(faces) > 0:
            d = faces[0]
            y_center = (d.top() + d.bottom()) // 2
            x_center = (d.left() + d.right()) // 2
            h = d.bottom() - d.top()
            w = d.right() - d.left()

            h_pad = int(h * padding_factor)
            w_pad = int(w * padding_factor)

            y1 = max(0, y_center - h_pad // 2)
            y2 = min(frame_h, y_center + h_pad // 2)
            x1 = max(0, x_center - w_pad // 2)
            x2 = min(frame_w, x_center + w_pad // 2)

            face_crop = frame[y1:y2, x1:x2]
            if face_crop.size != 0:
                resized = cv2.resize(face_crop, target_size)
                cropped.append(resized.astype(np.float32) / 255.0)
                used_face_crop = True

        if not used_face_crop:
            resized = cv2.resize(frame, target_size)
            cropped.append(resized.astype(np.float32) / 255.0)

    return np.stack(cropped, axis=0)  # shape: (num_frames, H, W, 3)
