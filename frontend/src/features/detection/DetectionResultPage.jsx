import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { lazy, Suspense } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Download,
  Clock,
  Gauge,
  Pin,
  Star,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { AuthenticatedImage } from "../../components/ui/AuthenticatedImage";
import { analysisApi } from "../upload/api/analysisApi";
import { useMotionStore } from "../../store/motionStore";
import { ConfidenceGauge } from "./ConfidenceGauge";

const ScanningVisualization = lazy(() =>
  import("../../three/ScanningVisualization").then((m) => ({ default: m.ScanningVisualization }))
);

function useJobPolling(jobId) {
  return useQuery({
    queryKey: ["job", jobId],
    queryFn: () => analysisApi.getJob(jobId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "queued" || status === "processing" ? 2000 : false;
    },
  });
}

export default function DetectionResultPage() {
  const { jobId } = useParams();
  const queryClient = useQueryClient();
  const { data: job, isLoading, isError, error } = useJobPolling(jobId);

  const pinMutation = useMutation({
    mutationFn: () => analysisApi.togglePin(jobId),
    onSuccess: (updatedJob) => {
      queryClient.setQueryData(["job", jobId], updatedJob);
      toast.success(updatedJob.isPinned ? "Analysis pinned." : "Analysis unpinned.");
    },
    onError: () => toast.error("Could not update the pin.")
  });

  const favoriteMutation = useMutation({
    mutationFn: () => analysisApi.toggleFavorite(jobId),
    onSuccess: (updatedJob) => {
      queryClient.setQueryData(["job", jobId], updatedJob);
      toast.success(updatedJob.isFavorite ? "Analysis added to favorites." : "Removed from favorites.");
    },
    onError: () => toast.error("Could not update favorites.")
  });

  const pdfMutation = useMutation({
    mutationFn: () => analysisApi.generatePdf(jobId),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `M4HDeepGuard_Report_${jobId.slice(0, 8)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    },
    onError: () => toast.error("Could not generate PDF report."),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError) {
    return <DetailState title="Could not load analysis" message={error?.response?.data?.message || error?.message} />;
  }

  if (!job) {
    return <DetailState title="Analysis not found" message="This analysis may have been deleted or is no longer available." />;
  }

  if (job.status === "queued" || job.status === "processing") {
    return <ProcessingState filename={job.originalFilename} />;
  }

  if (job.status === "failed") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="h-16 w-16 rounded-2xl bg-danger/15 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-8 w-8 text-danger" />
        </div>
        <h2 className="text-xl font-bold text-ink">Analysis failed</h2>
        <p className="text-ink-muted mt-2">{job.errorMessage || "An unexpected error occurred."}</p>
      </div>
    );
  }

  if (!job.result) {
    return (
      <DetailState
        title="Result is unavailable"
        message="This analysis is marked completed, but no detection result was stored. Please run the analysis again."
      />
    );
  }

  const result = job.result;
  const isDeepfake = result.verdict === "deepfake";
  const imagePath = result.gradcamImagePath || result.mfccImagePath;
  const imageLabel = result.gradcamImagePath ? "Grad-CAM Visualization" : "MFCC / Mel Spectrogram";
  const isPlaceholder = result.rawModelOutput?.placeholder === true;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card
          className={`p-6 border-2 ${isDeepfake ? "border-danger/30" : "border-safe/30"}`}
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`relative h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  isDeepfake ? "bg-danger/15" : "bg-safe/15"
                }`}
              >
                <motion.span
                  className={`absolute inset-0 rounded-2xl ${isDeepfake ? "bg-danger/30" : "bg-safe/30"}`}
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
                />
                {isDeepfake ? (
                  <ShieldAlert className="h-7 w-7 text-danger" />
                ) : (
                  <ShieldCheck className="h-7 w-7 text-safe" />
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-faint font-medium">Verdict</p>
                <h2 className={`text-2xl font-bold ${isDeepfake ? "text-danger" : "text-safe"}`}>
                  {isDeepfake ? "Likely Deepfake" : "Likely Authentic"}
                </h2>
                <p className="text-sm text-ink-muted mt-0.5 truncate max-w-md">{job.originalFilename}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Pin className="h-3.5 w-3.5" />}
                isLoading={pinMutation.isPending}
                onClick={() => pinMutation.mutate()}
              >
                {job.isPinned ? "Unpin" : "Pin"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Star className="h-3.5 w-3.5" />}
                isLoading={favoriteMutation.isPending}
                onClick={() => favoriteMutation.mutate()}
              >
                {job.isFavorite ? "Unfavorite" : "Favorite"}
              </Button>
              <Button
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                isLoading={pdfMutation.isPending}
                onClick={() => pdfMutation.mutate()}
              >
                Download PDF
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 items-center">
            <Metric label="Probability" value={`${(result.probability * 100).toFixed(1)}%`} icon={Gauge} />
            <Metric
              label="Confidence"
              value={`${(result.confidenceScore * 100).toFixed(1)}%`}
              icon={ShieldCheck}
            />
            <div className="flex justify-center">
              <ConfidenceGauge
                value={result.riskScore}
                label="Risk Score"
                colorClass={isDeepfake ? "stroke-danger" : "stroke-safe"}
                size={80}
              />
            </div>
            <Metric label="Inference Time" value={`${Number(result.inferenceTimeMs || 0).toFixed(0)}ms`} icon={Clock} />
          </div>
        </Card>
      </motion.div>

      <Card>
        <CardHeader>
          <CardTitle>AI Explanation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-muted leading-relaxed">{result.explanation}</p>
        </CardContent>
      </Card>

      {imagePath && (
        <Card>

        {isPlaceholder && (
          <Card className="border-warning/30">
            <CardContent>
              <p className="text-sm text-ink-muted">
                This result was generated by the untrained placeholder model.
              </p>
            </CardContent>
          </Card>
        )}
          <CardHeader>
            <CardTitle>{imageLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <AuthenticatedImage
              path={imagePath}
              alt={imageLabel}
              className="rounded-xl border border-base-border w-full max-w-xl mx-auto"
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Security Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {result.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-ink-muted">
                <ShieldCheck className="h-4 w-4 text-brand-400 mt-0.5 shrink-0" />
                {rec}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function DetailState({ title, message }) {
  return (
    <div className="max-w-2xl mx-auto text-center py-20">
      <div className="h-16 w-16 rounded-2xl bg-brand-600/10 flex items-center justify-center mx-auto mb-6">
        <AlertTriangle className="h-8 w-8 text-brand-500" />
      </div>
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      <p className="text-ink-muted mt-2">{message || "Please try again."}</p>
    </div>
  );
}

function ProcessingState({ filename }) {
  const shouldRender3D = useMotionStore((s) => !s.reduceMotion && s.supportsWebGL);

  return (
    <div className="max-w-2xl mx-auto text-center py-16">
      <div className="relative h-40 w-40 rounded-3xl bg-brand-600/10 border border-brand-600/20 flex items-center justify-center mx-auto mb-6 overflow-hidden">
        {shouldRender3D ? (
          <Suspense fallback={<Loader2 className="h-8 w-8 text-brand-400 animate-spin" />}>
            <ScanningVisualization />
          </Suspense>
        ) : (
          <>
            <div className="scan-sweep" />
            <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
          </>
        )}
      </div>
      <h2 className="text-xl font-bold text-ink">Analyzing "{filename}"</h2>
      <p className="text-ink-muted mt-2">
        Our AI models are examining the media for signs of synthetic manipulation. This usually
        takes under a minute.
      </p>
    </div>
  );
}

function Metric({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl bg-base-surface border border-base-border p-3">
      <div className="flex items-center gap-1.5 text-ink-faint text-xs mb-1">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <p className="font-mono font-semibold text-ink text-lg">{value}</p>
    </div>
  );
}
