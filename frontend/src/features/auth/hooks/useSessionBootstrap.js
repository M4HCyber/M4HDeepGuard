import { useEffect } from "react";
import { authApi } from "../api/authApi";
import { useAuthStore } from "../../../store/authStore";

/**
 * On app load, attempt a silent refresh using the httpOnly refresh cookie.
 * If it succeeds, fetch the current user and populate the session.
 * If it fails (no cookie / expired), the user is simply left logged out.
 */
export function useSessionBootstrap() {
  const { setSession, finishInitializing } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const { accessToken } = await authApi.refresh();
        if (cancelled) return;
        useAuthStore.setState({ accessToken });
        const { user } = await authApi.me();
        if (cancelled) return;
        setSession(user, accessToken);
      } catch {
        if (!cancelled) finishInitializing();
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
