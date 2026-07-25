import { useEffect, useState } from "react";
import { api } from "../../services/apiClient";
import { Skeleton } from "../../components/ui/Skeleton";

/**
 * Renders an image served behind JWT auth. A plain <img src> can't carry
 * an Authorization header, so we fetch the bytes via axios (which does
 * attach it) and render them as a blob object URL.
 */
export function AuthenticatedImage({ path, alt, className }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;

    api
      .get(`/media/reports/${path}`, { responseType: "blob" })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setSrc(objectUrl);
      })
      .catch(() => !cancelled && setError(true));

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  if (error) {
    return <p className="text-sm text-ink-faint text-center py-6">Could not load visualization.</p>;
  }
  if (!src) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }
  return <img src={src} alt={alt} className={className} />;
}
