import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Mail, CheckCircle2 } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { Input, Label, FieldError } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { authApi } from "./api/authApi";

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const mutation = useMutation({
    mutationFn: ({ email }) => authApi.forgotPassword(email),
  });

  if (mutation.isSuccess) {
    return (
      <AuthLayout title="Check your email">
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <CheckCircle2 className="h-10 w-10 text-safe" />
          <p className="text-sm text-ink-muted">
            If an account exists for that email, we've sent a password reset link. It expires in 30 minutes.
          </p>
          <Link to="/login" className="text-sm text-brand-400 hover:text-brand-300 font-medium mt-2">
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link"
    >
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="email" required>
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email}
            {...register("email", { required: "Email is required" })}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
        <Button type="submit" className="w-full" isLoading={mutation.isPending}>
          Send reset link
        </Button>
      </form>
      <p className="text-sm text-ink-muted text-center mt-6">
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
