import {
  Activity,
  Bandage,
  Bone,
  HeartPulse,
  ShieldCheck,
  Thermometer,
  Wind,
  Accessibility,
} from "lucide-react";
import type { Product } from "@/types/catalog";

export function ProductIllustration({ product }: { product: Product }) {
  const palette = {
    teal: "from-emerald-50 to-teal-100/80 text-teal-700 border-teal-200/70",
    blue: "from-sky-50 to-blue-100/80 text-sky-700 border-sky-200/70",
    amber: "from-amber-50 to-orange-100/80 text-amber-700 border-amber-200/70",
    slate: "from-slate-100 to-slate-200/80 text-slate-700 border-slate-300/70",
  }[product.accentTheme];

  const renderIcon = () => {
    const cat = product.category.toLowerCase();
    if (cat.includes("thermo")) return <Thermometer className="h-11 w-11 stroke-[1.6]" />;
    if (cat.includes("mobility")) return <Accessibility className="h-11 w-11 stroke-[1.6]" />;
    if (cat.includes("wound")) return <Bandage className="h-11 w-11 stroke-[1.6]" />;
    if (cat.includes("cardio")) return <HeartPulse className="h-11 w-11 stroke-[1.6]" />;
    if (cat.includes("respiratory")) return <Wind className="h-11 w-11 stroke-[1.6]" />;
    if (cat.includes("diabetes")) return <Activity className="h-11 w-11 stroke-[1.6]" />;
    if (product.riskClass === "Orthopaedic Support") return <Bone className="h-11 w-11 stroke-[1.6]" />;
    return <ShieldCheck className="h-11 w-11 stroke-[1.6]" />;
  };

  return (
    <div
      className={`relative flex h-36 w-full items-center justify-center rounded-xl border bg-gradient-to-br ${palette} overflow-hidden`}
    >
      <div className="flex flex-col items-center gap-1.5">
        {renderIcon()}
        <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-700 shadow-xs">
          {product.category}
        </span>
      </div>

      {/* CDSCO verified corner stamp */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-xs ring-1 ring-emerald-200">
        <ShieldCheck className="h-3 w-3" />
        CDSCO Verified
      </div>

      {/* Risk class pill */}
      <div className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/85 px-2 py-0.5 text-[10px] font-medium text-white">
        {product.riskClass}
      </div>
    </div>
  );
}
