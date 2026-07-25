import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Activity, Clock, AlertTriangle, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { dashboardApi } from "./api/dashboardApi";
import { StatCard } from "./StatCard";
import { RecentAnalysesList } from "./RecentAnalysesList";
import { SkeletonCard } from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";
import { useAuthStore } from "../../store/authStore";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: dashboardApi.getStats,
    refetchInterval: 15000,
  });

  const stats = data?.stats;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-ink">
            Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
          </h2>
          <p className="text-ink-muted mt-1">Here's what's happening with your deepfake analyses.</p>
        </div>
        <Button as={Link} to="/upload" leftIcon={<Upload className="h-4 w-4" />}>
          New Analysis
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Analyses" value={stats?.totalAnalyses ?? 0} icon={ShieldCheck} accent="brand" />
          <StatCard label="Processing" value={stats?.processing ?? 0} icon={Activity} accent="brand" />
          <StatCard label="Completed" value={stats?.completed ?? 0} icon={Clock} accent="safe" />
          <StatCard label="Failed" value={stats?.failed ?? 0} icon={AlertTriangle} accent="danger" />
        </div>
      )}

      <RecentAnalysesList jobs={data?.recentAnalyses} />
    </div>
  );
}
