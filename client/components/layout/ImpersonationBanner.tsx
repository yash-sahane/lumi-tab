"use client";

import { useRouter } from "next/navigation";
import { Shield, X } from "lucide-react";
import { useAuthStore } from "@/stores";
import { Button } from "@/components/ui/button";

export function ImpersonationBanner() {
  const router = useRouter();
  const { isImpersonating, user, originalAdmin, endImpersonation } =
    useAuthStore();

  if (!isImpersonating) return null;

  const handleEnd = async () => {
    await endImpersonation();
    router.push("/admin/users");
  };

  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-3 bg-amber-500 px-4 py-2 text-sm font-medium text-white shadow-md">
      <Shield className="h-4 w-4 shrink-0" />
      <span>
        Viewing as <strong>{user?.name || user?.email || "user"}</strong>
        {originalAdmin && (
          <span className="opacity-80"> (admin: {originalAdmin.email})</span>
        )}
      </span>
      <Button
        size="sm"
        variant="secondary"
        className="ml-2 h-7 gap-1 bg-white/20 text-white hover:bg-white/30"
        onClick={handleEnd}
      >
        <X className="h-3.5 w-3.5" />
        End Impersonation
      </Button>
    </div>
  );
}
