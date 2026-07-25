import { Link } from "react-router-dom";
import { FileVideo, FileAudio, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

const STATUS_CONFIG = {
  queued: { icon: Clock, variant: "neutral", label: "Queued" },
  processing: { icon: Loader2, variant: "brand", label: "Processing" },
  completed: { icon: CheckCircle2, variant: "safe", label: "Completed" },
  failed: { icon: XCircle, variant: "danger", label: "Failed" },
};

export function RecentAnalysesList({ jobs }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Analyses</CardTitle>
        <Link to="/history" className="text-xs text-brand-400 hover:text-brand-300 font-medium">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {(!jobs || jobs.length === 0) && (
          <div className="text-center py-10">
            <p className="text-sm text-ink-muted">No analyses yet.</p>
            <Link to="/upload" className="text-sm text-brand-400 hover:text-brand-300 font-medium">
              Upload your first file
            </Link>
          </div>
        )}
        <ul className="divide-y divide-base-border">
          {jobs?.map((job) => {
            const MediaIcon = job.mediaType === "video" ? FileVideo : FileAudio;
            const status = STATUS_CONFIG[job.status];
            const StatusIcon = status.icon;
            return (
              <li key={job.id}>
                <Link
                  to={`/analysis/${job.id}`}
                  className="flex items-center gap-3 py-3 hover:bg-veil/5 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-veil/5 flex items-center justify-center shrink-0">
                    <MediaIcon className="h-4 w-4 text-ink-muted" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink truncate">{job.originalFilename}</p>
                    <p className="text-xs text-ink-faint">
                      {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  {job.result && (
                    <Badge variant={job.result.verdict === "deepfake" ? "danger" : "safe"}>
                      {job.result.verdict}
                    </Badge>
                  )}
                  <Badge variant={status.variant}>
                    <StatusIcon className={job.status === "processing" ? "h-3 w-3 animate-spin" : "h-3 w-3"} />
                    {status.label}
                  </Badge>
                </Link>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
