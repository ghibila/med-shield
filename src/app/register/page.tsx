import { Suspense } from "react";
import { RegisterClient } from "@/components/RegisterClient";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-10 text-sm text-slate-500">Loading registration...</div>}>
      <RegisterClient />
    </Suspense>
  );
}
