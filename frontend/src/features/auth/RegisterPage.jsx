import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Mail, Lock, User } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { Input, Label, FieldError } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { useAuth } from "./hooks/useAuth";

export default function RegisterPage() {
  const { register: doRegister, isRegistering } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = (data) => doRegister(data);

  return (
    <AuthLayout title="Create your account" subtitle="Start detecting deepfakes in minutes">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="fullName" required>
            Full name
          </Label>
          <Input
            id="fullName"
            placeholder="Jane Doe"
            leftIcon={<User className="h-4 w-4" />}
            error={errors.fullName}
            {...register("fullName", {
              required: "Full name is required",
              minLength: { value: 2, message: "Must be at least 2 characters" },
            })}
          />
          <FieldError>{errors.fullName?.message}</FieldError>
        </div>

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

        <div>
          <Label htmlFor="password" required>
            Password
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
              pattern: {
                value: /^(?=.*[A-Z])(?=.*[0-9]).+$/,
                message: "Must include an uppercase letter and a number",
              },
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
            placeholder="Repeat your password"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) => value === password || "Passwords do not match",
            })}
          />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </div>

        <Button type="submit" className="w-full" isLoading={isRegistering}>
          Create account
        </Button>

        <p className="text-xs text-ink-faint text-center">
          By creating an account you agree to our Terms of Service and Privacy Policy.
        </p>
      </form>

      <p className="text-sm text-ink-muted text-center mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
