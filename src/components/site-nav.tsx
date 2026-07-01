import { Link, useRouter } from "@tanstack/react-router";
import { signOut } from "firebase/auth";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-context";
import { auth } from "@/lib/firebase";

export function SiteNav() {
  const { user, role } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    toast.success("Logged out");
    router.navigate({ to: "/" });
  };

  return (
    <nav className="flex items-center justify-between px-6 md:px-8 py-6 max-w-7xl mx-auto">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
          R
        </div>
        <span className="font-display font-bold text-xl">RePlay Ball</span>
      </Link>
      <div className="flex items-center gap-3 md:gap-4">
        <Link
          to="/classification"
          className="text-sm text-muted-foreground hover:text-foreground transition hidden sm:inline"
        >
          Classification
        </Link>
        <Link
          to="/platform"
          className="text-sm text-muted-foreground hover:text-foreground transition hidden sm:inline"
        >
          Platform
        </Link>
        {user && (
          <Link
            to="/dashboard"
            className="text-sm text-muted-foreground hover:text-foreground transition hidden sm:inline"
          >
            Dashboard
          </Link>
        )}
        {role === "admin" && (
          <Link
            to="/admin"
            className="text-sm text-muted-foreground hover:text-foreground transition hidden sm:inline"
          >
            Admin
          </Link>
        )}
        <Link
          to="/intake"
          className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
        >
          Submit a ball →
        </Link>
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold outline-none">
              {user.email?.[0]?.toUpperCase() ?? "U"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <>
            <Link
              to="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="text-sm text-muted-foreground hover:text-foreground transition hidden sm:inline"
            >
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
