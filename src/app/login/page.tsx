import { Suspense } from "react";
import { LoginClient } from "@/components/LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-500">Loading login portal...</div>}>
      <LoginClient />
    </Suspense>
  );
}
