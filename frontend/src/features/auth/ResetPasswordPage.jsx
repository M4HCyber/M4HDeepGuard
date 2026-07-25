import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Lock, CheckCircle2, XCircle } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { Input, Label, FieldError } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { authApi } from "./api/authApi";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const mutation = useMutation({
    mutationFn: ({ password }) => authApi.resetPassword(token, password),
  });

  if (!token) {
    return (
      <AuthLayout title="Invalid link">
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <XCircle className="h-10 w-10 text-danger" />
          <p className="text-sm text-ink-muted">
            This password reset link is missing a token. Please request a new one.
          </p>
          <Link to="/forgot-password" className="text-sm text-brand-400 hover:text-brand-300 font-medium mt-2">
            Request new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (mutation.isSuccess) {
    return (
      <AuthLayout title="Password reset">
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <CheckCircle2 className="h-10 w-10 text-safe" />
          <p className="text-sm text-ink-muted">
            Your password has been reset successfully. You can now sign in.
          </p>
          <Button className="mt-3" onClick={() => navigate("/login")}>
            Go to sign in
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password">
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="password" required>
            New password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="At least 8 characters"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "Must be at least 8 characters" },
            })}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="confirmPassword" required>
            Confirm password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword}
            {...register("confirmPassword", {
              validate: (value) => value === password || "Passwords do not match",
            })}
          />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </div>
        {mutation.isError && (
          <p className="text-sm text-danger">{mutation.error.message}</p>
        )}
        <Button type="submit" className="w-full" isLoading={mutation.isPending}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
