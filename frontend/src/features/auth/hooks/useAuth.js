import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authApi } from "../api/authApi";
import { useAuthStore } from "../../../store/authStore";

export function useAuth() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, accessToken, isAuthenticated, isInitializing, setSession, clearSession } =
    useAuthStore();

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data.user, data.accessToken);
      toast.success(`Welcome back, ${data.user.fullName.split(" ")[0]}.`);
      navigate("/dashboard");
    },
    onError: (err) => toast.error(err.message),
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => {
      toast.success("Account created. Check your email to verify your account.");
      navigate("/login");
    },
    onError: (err) => toast.error(err.message),
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearSession();
      queryClient.clear();
      navigate("/login");
    },
  });

  return {
    user,
    accessToken,
    isAuthenticated,
    isInitializing,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    logout: logoutMutation.mutate,
  };
}
