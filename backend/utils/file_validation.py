"""
M4HDeepGuard - Secure file upload validation.
Validates uploaded media by extension AND magic bytes (not trusting
client-supplied MIME type), enforces size limits, and generates safe
randomized storage filenames.
"""
import os
import uuid
import magic

from flask import current_app
from core.errors import ValidationError

# Magic-byte signatures we accept per media category.
# python-magic gives us a sniffed MIME type; we cross-check against an allowlist.
ALLOWED_VIDEO_MIME = {"video/mp4", "video/quicktime", "video/x-msvideo", "video/avi"}
ALLOWED_AUDIO_MIME = {
    "audio/mpeg",
    "audio/mp3",
    "audio/mpeg3",
    "audio/wav",
    "audio/x-wav",
    "audio/flac",
    "audio/x-flac",
}


def _extension_of(filename):
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def _looks_like_mp3(header_bytes):
    """Recognize MP3 ID3 metadata or an MPEG audio frame sync."""
    if header_bytes.startswith(b"ID3"):
        return True

    return any(
        header_bytes[index] == 0xFF
        and header_bytes[index + 1] & 0xE0 == 0xE0
        and header_bytes[index + 1] & 0x06
        for index in range(len(header_bytes) - 1)
    )


def detect_media_type(filename):
    ext = _extension_of(filename)
    if ext in current_app.config["ALLOWED_VIDEO_EXTENSIONS"]:
        return "video"
    if ext in current_app.config["ALLOWED_AUDIO_EXTENSIONS"]:
        return "audio"
    raise ValidationError(
        "Unsupported file format.",
        details={"allowed": {
            "video": list(current_app.config["ALLOWED_VIDEO_EXTENSIONS"]),
            "audio": list(current_app.config["ALLOWED_AUDIO_EXTENSIONS"]),
        }},
    )


def validate_and_store_upload(file_storage):
    """
    Validates an uploaded werkzeug FileStorage object by extension + magic bytes,
    then streams it to a securely-named path outside the web root.
    Returns (media_type, original_filename, stored_filename, absolute_path, size_bytes).
    """
    original_filename = file_storage.filename or "upload"
    media_type = detect_media_type(original_filename)
    ext = _extension_of(original_filename)

    # Read a small header chunk to sniff real content type without loading whole file
    header_bytes = file_storage.stream.read(2048)
    file_storage.stream.seek(0)
    sniffed_mime = magic.from_buffer(header_bytes, mime=True)

    allowed_mimes = ALLOWED_VIDEO_MIME if media_type == "video" else ALLOWED_AUDIO_MIME
    content_matches_extension = sniffed_mime in allowed_mimes
    if ext == "mp3" and not content_matches_extension:
        content_matches_extension = _looks_like_mp3(header_bytes)

    if not content_matches_extension:
        raise ValidationError(
            "File content does not match its extension.",
            details={"detected": sniffed_mime},
        )

    stored_filename = f"{uuid.uuid4().hex}.{ext}"
    absolute_path = os.path.join(current_app.config["UPLOAD_FOLDER"], stored_filename)

    file_storage.save(absolute_path)
    size_bytes = os.path.getsize(absolute_path)

    max_bytes = current_app.config["MAX_CONTENT_LENGTH"]
    if size_bytes > max_bytes:
        os.remove(absolute_path)
        raise ValidationError(
            "File exceeds maximum allowed size.",
            details={"maxMb": max_bytes // (1024 * 1024)},
        )

    return media_type, original_filename, stored_filename, absolute_path, size_bytes
