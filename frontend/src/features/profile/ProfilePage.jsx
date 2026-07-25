import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { User, Lock, Palette, Activity } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../../components/ui/Card";
import { Input, Label, FieldError } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { useMotionStore } from "../../store/motionStore";
import { api } from "../../services/apiClient";
import { useAuthStore } from "../../store/authStore";
import { formatDistanceToNow } from "date-fns";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const { reduceMotion, toggleReduceMotion } = useMotionStore();

  const profileForm = useForm({ defaultValues: { fullName: user?.fullName || "" } });
  const passwordForm = useForm();

  const updateProfileMutation = useMutation({
    mutationFn: (data) => api.patch("/profile", data).then((r) => r.data),
    onSuccess: (data) => {
      updateUser(data.user);
      toast.success("Profile updated.");
    },
    onError: (err) => toast.error(err.message),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => api.post("/profile/change-password", data).then((r) => r.data),
    onSuccess: () => {
      toast.success("Password changed successfully.");
      passwordForm.reset();
    },
    onError: (err) => toast.error(err.message),
  });

  const { data: activity } = useQuery({
    queryKey: ["profile-activity"],
    queryFn: () => api.get("/profile/activity").then((r) => r.data.items),
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <h2 className="text-xl font-bold text-ink">Profile & Settings</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4" /> Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={profileForm.handleSubmit((data) => updateProfileMutation.mutate(data))}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" {...profileForm.register("fullName", { required: true })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={user?.email || ""} disabled className="opacity-60" />
            </div>
            <Button type="submit" size="sm" isLoading={updateProfileMutation.isPending}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4" /> Change Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={passwordForm.handleSubmit((data) =>
              changePasswordMutation.mutate({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
              })
            )}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="currentPassword">Current password</Label>
              <Input
                id="currentPassword"
                type="password"
                error={passwordForm.formState.errors.currentPassword}
                {...passwordForm.register("currentPassword", { required: "Required" })}
              />
              <FieldError>{passwordForm.formState.errors.currentPassword?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <Input
                id="newPassword"
                type="password"
                error={passwordForm.formState.errors.newPassword}
                {...passwordForm.register("newPassword", {
                  required: "Required",
                  minLength: { value: 8, message: "At least 8 characters" },
                })}
              />
              <FieldError>{passwordForm.formState.errors.newPassword?.message}</FieldError>
            </div>
            <Button type="submit" size="sm" isLoading={changePasswordMutation.isPending}>
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Appearance
          </CardTitle>
          <CardDescription>Choose how M4HDeepGuard looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-base-border">
            <div>
              <p className="text-sm font-medium text-ink">Reduce motion</p>
              <p className="text-xs text-ink-faint mt-0.5">
                Turns off the 3D AI Core and particle animations across the app.
              </p>
            </div>
            <button
              role="switch"
              aria-checked={reduceMotion}
              onClick={toggleReduceMotion}
              className={`relative h-6 w-11 rounded-full transition-colors shrink-0 ${
                reduceMotion ? "bg-brand-600" : "bg-veil/10"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  reduceMotion ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4" /> Account Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {activity?.slice(0, 8).map((log) => (
              <li key={log.id} className="flex justify-between text-sm">
                <span className="text-ink-muted">{log.action.replace(/[._]/g, " ")}</span>
                <span className="text-ink-faint">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                </span>
              </li>
            ))}
            {(!activity || activity.length === 0) && (
              <p className="text-sm text-ink-faint">No recent activity.</p>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
