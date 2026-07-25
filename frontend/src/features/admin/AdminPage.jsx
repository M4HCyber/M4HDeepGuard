import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Activity, FileClock, ShieldOff, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { StatCard } from "../dashboard/StatCard";
import { api } from "../../services/apiClient";
import { formatDistanceToNow } from "date-fns";

export default function AdminPage() {
  const [tab, setTab] = useState("users");
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get("/admin/stats").then((r) => r.data.stats),
  });

  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api.get("/admin/users").then((r) => r.data),
    enabled: tab === "users",
  });

  const { data: auditData } = useQuery({
    queryKey: ["admin-audit"],
    queryFn: () => api.get("/admin/audit-logs").then((r) => r.data),
    enabled: tab === "audit",
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ userId, isActive }) =>
      api.patch(`/admin/users/${userId}/status`, { isActive }).then((r) => r.data),
    onSuccess: () => {
      toast.success("User status updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-ink">Admin Panel</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats?.totalUsers ?? "—"} icon={Users} accent="brand" />
        <StatCard label="Active Users" value={stats?.activeUsers ?? "—"} icon={ShieldCheck} accent="safe" />
        <StatCard label="Total Analyses" value={stats?.totalAnalyses ?? "—"} icon={Activity} accent="brand" />
        <StatCard label="Failed Analyses" value={stats?.failedAnalyses ?? "—"} icon={FileClock} accent="danger" />
      </div>

      <div className="flex gap-2 border-b border-base-border">
        {[
          { id: "users", label: "Users" },
          { id: "audit", label: "Audit Logs" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id ? "border-brand-500 text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-base-surface text-ink-faint text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left font-medium px-4 py-3">User</th>
                <th className="text-left font-medium px-4 py-3">Role</th>
                <th className="text-left font-medium px-4 py-3">Status</th>
                <th className="text-left font-medium px-4 py-3">Joined</th>
                <th className="text-right font-medium px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-base-border">
              {usersData?.items.map((u) => (
                <tr key={u.id} className="hover:bg-veil/5">
                  <td className="px-4 py-3">
                    <p className="text-ink font-medium">{u.fullName}</p>
                    <p className="text-ink-faint text-xs">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === "admin" ? "brand" : "neutral"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? "safe" : "danger"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() =>
                        toggleActiveMutation.mutate({ userId: u.id, isActive: !u.isActive })
                      }
                      className="text-ink-faint hover:text-brand-400 p-1.5 rounded-lg hover:bg-veil/5"
                      aria-label={u.isActive ? "Suspend user" : "Activate user"}
                    >
                      {u.isActive ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>
      )}

      {tab === "audit" && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Audit Log Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-base-border">
              {auditData?.items.map((log) => (
                <li key={log.id} className="py-2.5 flex justify-between text-sm">
                  <span className="text-ink-muted font-mono text-xs">{log.action}</span>
                  <span className="text-ink-faint text-xs">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
