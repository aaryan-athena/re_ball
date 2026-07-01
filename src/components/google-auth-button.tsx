import { useRouter } from "@tanstack/react-router";
import { signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { toast } from "sonner";

import { auth, googleProvider } from "@/lib/firebase";

export function GoogleAuthButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      router.navigate({ to: "/dashboard" });
    } catch {
      toast.error("Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-full border border-border px-7 py-3 font-semibold hover:bg-secondary transition disabled:opacity-50"
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v2.97h3.86c2.26-2.09 3.56-5.17 3.56-8.79z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-2.97c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.31A7.16 7.16 0 0 1 4.9 12c0-.8.14-1.57.37-2.31V6.6H1.29A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.29 5.4l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.6l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
        />
      </svg>
      {loading ? "Connecting…" : "Continue with Google"}
    </button>
  );
}
