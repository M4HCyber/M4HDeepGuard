"""Tests for secure uploaded-media validation."""
import io

from werkzeug.datastructures import FileStorage

from utils.file_validation import validate_and_store_upload


def test_upload_accepts_mp3_id3_header(app, tmp_path):
    app.config["UPLOAD_FOLDER"] = str(tmp_path)
    upload = FileStorage(
        stream=io.BytesIO(b"ID3" + b"\x00" * 2048),
        filename="voice.mp3",
    )

    media_type, original_name, stored_name, path, size = validate_and_store_upload(upload)

    assert media_type == "audio"
    assert original_name == "voice.mp3"
    assert stored_name.endswith(".mp3")
    assert path.endswith(stored_name)
    assert size == 2051