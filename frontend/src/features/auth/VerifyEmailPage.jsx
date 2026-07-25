import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import AuthLayout from "./AuthLayout";
import Button from "../../components/ui/Button";
import { authApi } from "./api/authApi";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const mutation = useMutation({
    mutationFn: () => authApi.verifyEmail(token),
  });

  useEffect(() => {
    if (token) mutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <AuthLayout title="Email verification">
      <div className="flex flex-col items-center text-center gap-3 py-4">
        {!token && (
          <>
            <XCircle className="h-10 w-10 text-danger" />
            <p className="text-sm text-ink-muted">This verification link is missing a token.</p>
          </>
        )}
        {token && mutation.isPending && (
          <>
            <Loader2 className="h-10 w-10 text-brand-400 animate-spin" />
            <p className="text-sm text-ink-muted">Verifying your email…</p>
          </>
        )}
        {mutation.isSuccess && (
          <>
            <CheckCircle2 className="h-10 w-10 text-safe" />
            <p className="text-sm text-ink-muted">Your email has been verified. You're all set.</p>
          </>
        )}
        {mutation.isError && (
          <>
            <XCircle className="h-10 w-10 text-danger" />
            <p className="text-sm text-ink-muted">{mutation.error.message}</p>
          </>
        )}
        <Button as={Link} to="/login" className="mt-3">
          Go to sign in
        </Button>
      </div>
    </AuthLayout>
  );
}
