import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import Button from "../components/ui/Button";
import { useMotionStore } from "../store/motionStore";

const NotFoundScene = lazy(() =>
  import("../three/NotFoundScene").then((m) => ({ default: m.NotFoundScene }))
);

export default function NotFoundPage() {
  const shouldRender3D = useMotionStore((s) => !s.reduceMotion && s.supportsWebGL);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base px-6 text-center">
      <div className="relative h-40 w-40 flex items-center justify-center mb-2">
        {shouldRender3D ? (
          <Suspense fallback={<StaticIcon />}>
            <NotFoundScene />
          </Suspense>
        ) : (
          <StaticIcon />
        )}
      </div>
      <h1 className="text-2xl font-bold text-ink">Page not found</h1>
      <p className="text-ink-muted mt-2 max-w-sm">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Button as={Link} to="/" className="mt-6">
        Back to home
      </Button>
    </div>
  );
}

function StaticIcon() {
  return (
    <div className="h-16 w-16 rounded-2xl bg-brand-600/15 flex items-center justify-center">
      <ShieldAlert className="h-8 w-8 text-brand-400" />
    </div>
  );
}
