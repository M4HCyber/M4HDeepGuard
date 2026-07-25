import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, Download, Trash2, FileVideo, FileAudio, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { historyApi } from "./api/historyApi";
import { api } from "../../services/apiClient";

const STATUS_OPTIONS = ["", "queued", "processing", "completed", "failed"];
const MEDIA_OPTIONS = ["", "video", "audio"];

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["history", { search, status, mediaType, page }],
    queryFn: () =>
      historyApi.list({
        search: search || undefined,
        status: status || undefined,
        mediaType: mediaType || undefined,
        page,
        perPage: 15,
      }),
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: historyApi.remove,
    onSuccess: () => {
      toast.success("Analysis deleted.");
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });

  const handleExportCsv = async () => {
    const res = await api.get("/history/export/csv", { responseType: "blob" });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = "m4hdeepguard_history.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const items = data?.items || [];
  const pagination = data?.pagination;

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-ink">Analysis History</h2>
        <Button variant="secondary" size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>

      <Card className="p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search by filename…"
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-xl bg-base-surface border border-base-border text-sm text-ink px-3"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt ? opt[0].toUpperCase() + opt.slice(1) : "All statuses"}
            </option>
          ))}
        </select>
        <select
          value={mediaType}
          onChange={(e) => {
            setMediaType(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-xl bg-base-surface border border-base-border text-sm text-ink px-3"
        >
          {MEDIA_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt ? opt[0].toUpperCase() + opt.slice(1) : "All types"}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-base-surface text-ink-faint text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left font-medium px-4 py-3">File</th>
              <th className="text-left font-medium px-4 py-3">Status</th>
              <th className="text-left font-medium px-4 py-3">Verdict</th>
              <th className="text-left font-medium px-4 py-3">Date</th>
              <th className="text-right font-medium px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-base-border">
            {isLoading && (
              <tr>
                <td colSpan={5} className="text-center py-10 text-ink-muted">
                  Loading…
                </td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-10 text-ink-muted">
                  No analyses found.
                </td>
              </tr>
            )}
            {items.map((job) => {
              const MediaIcon = job.mediaType === "video" ? FileVideo : FileAudio;
              return (
                <tr key={job.id} className="hover:bg-veil/5 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/analysis/${job.id}`} className="flex items-center gap-2.5 min-w-0">
                      <MediaIcon className="h-4 w-4 text-ink-muted shrink-0" />
                      <span className="truncate max-w-xs text-ink font-medium">{job.originalFilename}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={job.status === "failed" ? "danger" : job.status === "completed" ? "safe" : "neutral"}>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {job.result ? (
                      <Badge variant={job.result.verdict === "deepfake" ? "danger" : "safe"}>
                        {job.result.verdict}
                      </Badge>
                    ) : (
                      <span className="text-ink-faint">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deleteMutation.mutate(job.id)}
                      className="text-ink-faint hover:text-danger transition-colors p-1.5 rounded-lg hover:bg-danger/10"
                      aria-label="Delete analysis"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </Card>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-faint">
            Page {pagination.page} of {pagination.totalPages} &middot; {pagination.totalItems} total
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasPrev}
              onClick={() => setPage((p) => p - 1)}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => setPage((p) => p + 1)}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
