import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileVideo, FileAudio, X } from "lucide-react";
import clsx from "clsx";

const ACCEPTED_TYPES = {
  "video/mp4": [".mp4"],
  "video/quicktime": [".mov"],
  "video/x-msvideo": [".avi"],
  "audio/mpeg": [".mp3"],
  "audio/wav": [".wav"],
  "audio/flac": [".flac"],
};

const MAX_SIZE_BYTES = 250 * 1024 * 1024;

export function MediaDropzone({ onFileSelected, disabled }) {
  const [rejectionError, setRejectionError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        const reason = rejectedFiles[0].errors[0]?.code;
        setRejectionError(
          reason === "file-too-large"
            ? "File exceeds the 250MB size limit."
            : "Unsupported file format. Please upload MP4, AVI, MOV, MP3, WAV, or FLAC."
        );
        return;
      }
      setRejectionError(null);
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE_BYTES,
    maxFiles: 1,
    disabled,
  });

  const clearFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    onFileSelected(null);
  };

  const isVideo = selectedFile?.type.startsWith("video");

  return (
    <div>
      <div
        {...getRootProps()}
        className={clsx(
          "relative overflow-hidden rounded-3xl border-2 border-dashed p-6 sm:p-12 text-center cursor-pointer transition-colors duration-200",
          isDragActive ? "border-brand-500 bg-brand-600/5" : "border-base-border hover:border-veil/20",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        {disabled && <div className="scan-sweep" />}

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="h-14 w-14 rounded-2xl bg-brand-600/15 flex items-center justify-center">
                {isVideo ? (
                  <FileVideo className="h-6 w-6 text-brand-400" />
                ) : (
                  <FileAudio className="h-6 w-6 text-brand-400" />
                )}
              </div>
              <div>
                <p className="font-medium text-ink">{selectedFile.name}</p>
                <p className="text-sm text-ink-faint mt-0.5">
                  {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                </p>
              </div>
              {!disabled && (
                <button
                  onClick={clearFile}
                  className="mt-2 flex items-center gap-1.5 text-xs text-ink-faint hover:text-danger transition-colors"
                >
                  <X className="h-3.5 w-3.5" /> Remove file
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="h-14 w-14 rounded-2xl bg-veil/5 flex items-center justify-center">
                <UploadCloud className="h-6 w-6 text-ink-muted" />
              </div>
              <div>
                <p className="font-medium text-ink">
                  {isDragActive ? "Drop your file here" : "Drag & drop a file, or click to browse"}
                </p>
                <p className="text-sm text-ink-faint mt-1">
                  Video: MP4, AVI, MOV &nbsp;•&nbsp; Audio: MP3, WAV, FLAC &nbsp;•&nbsp; Max 250MB
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {rejectionError && <p className="text-sm text-danger mt-2 text-center">{rejectionError}</p>}
    </div>
  );
}
