import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { MediaDropzone } from "./MediaDropzone";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { analysisApi } from "./api/analysisApi";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => analysisApi.upload(file, setProgress),
    onSuccess: (data) => {
      toast.success("Upload complete. Analysis in progress.");
      navigate(`/analysis/${data.job.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-2xl bg-brand-600/15 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="h-6 w-6 text-brand-400" />
          </div>
          <h2 className="text-xl font-bold text-ink">Analyze media for deepfakes</h2>
          <p className="text-ink-muted mt-1 text-sm">
            Upload a video or audio file. Our AI models will analyze it for signs of synthetic manipulation.
          </p>
        </div>

        <Card className="p-6">
          <MediaDropzone onFileSelected={setFile} disabled={mutation.isPending} />

          {mutation.isPending && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-ink-muted mb-1.5">
                <span>Uploading…</span>
                <span className="font-mono">{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-veil/5 overflow-hidden">
                <motion.div
                  className="h-full bg-brand-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut" }}
                />
              </div>
            </div>
          )}

          <Button
            className="w-full mt-5"
            disabled={!file}
            isLoading={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? "Analyzing…" : "Start Analysis"}
          </Button>
        </Card>
      </motion.div>
    </div>
  );
}
