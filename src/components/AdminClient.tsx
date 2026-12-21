"use client";

import { useState } from "react";
import {
  AlertCircle,
  BriefcaseMedical,
  CheckCircle2,
  IndianRupee,
  Layers,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { formatInr, getGrossMarginPercent } from "@/lib/pricing";
import type { EmployeeDepartment, SessionUser } from "@/types/auth";
import type { OrderRecord, Product, RiskClass, SourcingModel } from "@/types/catalog";

export function AdminClient({
  currentEmployee,
  initialProducts,
  initialOrders,
  initialEmployees,
}: {
  currentEmployee: SessionUser;
  initialProducts: Product[];
  initialOrders: OrderRecord[];
  initialEmployees: SessionUser[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders] = useState<OrderRecord[]>(initialOrders);
  const [employees, setEmployees] = useState<SessionUser[]>(initialEmployees);
  const [empMessage, setEmpMessage] = useState<string>("");
  const [newEmpName, setNewEmpName] = useState("");
  const [newEmpEmail, setNewEmpEmail] = useState("");
  const [newEmpPhone, setNewEmpPhone] = useState("");
  const [newEmpId, setNewEmpId] = useState("");
  const [newEmpDept, setNewEmpDept] = useState<EmployeeDepartment>("Compliance & QA");
  const [newEmpPass, setNewEmpPass] = useState("");

  // Add Product form state
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [riskClass, setRiskClass] = useState<RiskClass>("Class A");
  const [category, setCategory] = useState("Diagnostics");
  const [cdscoLicenseNumber, setCdscoLicenseNumber] = useState("");
  const [manufacturerName, setManufacturerName] = useState("");
  const [isVerifiedSource, setIsVerifiedSource] = useState(true);
  const [packagingVerificationNotes, setPackagingVerificationNotes] = useState(
    "Box rear displays CDSCO license number, MRP, and lot code."
  );
  const [hsnCode, setHsnCode] = useState("90189099");
  const [gstRatePercent, setGstRatePercent] = useState<5 | 12 | 18>(12);
  const [mrpInr, setMrpInr] = useState(999);
  const [b2cPriceInr, setB2cPriceInr] = useState(749);
  const [estimatedCostInr, setEstimatedCostInr] = useState(490);
  const [sourcingModel, setSourcingModel] = useState<SourcingModel>("JIT_DISTRIBUTOR");
  const [distributorSource, setDistributorSource] = useState("Medikabazaar JIT Hub");
  const [onHandUnits, setOnHandUnits] = useState(0);

  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    messages: string[];
  } | null>(null);

  const totalInventoryCapitalInr = products.reduce(
    (sum, p) => sum + p.estimatedCostInr * p.onHandUnits,
    0
  );
  const jitCount = products.filter((p) => p.sourcingModel === "JIT_DISTRIBUTOR").length;
  const consumablesCount = products.filter((p) => p.isConsumable).length;
  const avgOrthoMargin = Math.round(
    products
      .filter((p) => p.riskClass === "Orthopaedic Support")
      .reduce((acc, p, _, arr) => acc + getGrossMarginPercent(p.b2cPriceInr, p.estimatedCostInr) / arr.length, 0)
  );

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku,
        name,
        shortDescription,
        riskClass,
        category,
        cdscoLicenseNumber,
        manufacturerName,
        isVerifiedSource,
        packagingVerificationNotes,
        hsnCode,
        gstRatePercent,
        mrpInr,
        b2cPriceInr,
        estimatedCostInr,
        sourcingModel,
        distributorSource,
        onHandUnits,
      }),
    });

    const data = (await response.json()) as {
      product?: Product;
      details?: string[];
      error?: string;
    };

    if (!response.ok || !data.product) {
      setSubmitStatus({
        type: "error",
        messages: data.details ?? [data.error ?? "Failed compliance validation."],
      });
      return;
    }

    setProducts((prev) => [...prev, data.product!]);
    setSubmitStatus({
      type: "success",
      messages: [`Listed ${data.product.name} (${data.product.cdscoLicenseNumber}) after passing CDSCO audit.`],
    });
    setSku("");
    setName("");
    setShortDescription("");
    setCdscoLicenseNumber("");
    setManufacturerName("");
  };

  const handleToggleEmployee = async (emp: SessionUser) => {
    setEmpMessage("");
    const response = await fetch("/api/employees", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: emp.id, active: !emp.active }),
    });
    const data = (await response.json()) as { employee?: SessionUser; error?: string };
    if (!response.ok || !data.employee) {
      setEmpMessage(data.error || "Unable to update employee status.");
      return;
    }
    setEmployees((prev) => prev.map((e) => (e.id === emp.id ? data.employee! : e)));
    setEmpMessage(
      `${data.employee.fullName} (${data.employee.employeeId}) marked ${
        data.employee.active ? "Active" : "Suspended"
      }.`
    );
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmpMessage("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "EMPLOYEE",
        fullName: newEmpName,
        email: newEmpEmail,
        phone: newEmpPhone,
        password: newEmpPass,
        employeeId: newEmpId,
        department: newEmpDept,
      }),
    });
    const data = (await response.json()) as {
      user?: SessionUser;
      details?: string[];
      error?: string;
    };
    if (!response.ok || !data.user) {
      setEmpMessage((data.details ?? [data.error ?? "Failed to create employee."]).join(" "));
      return;
    }
    setEmployees((prev) => [...prev, data.user!]);
    setEmpMessage(`Added employee ${data.user.fullName} (${data.user.employeeId}).`);
    setNewEmpName("");
    setNewEmpEmail("");
    setNewEmpPhone("");
    setNewEmpId("");
    setNewEmpPass("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operations, JIT Sourcing &amp; Employee Management
          </h1>
          <p className="text-sm text-slate-600">
            Monitor low-inventory capital, enforce CDSCO onboarding rules, and manage internal staff access.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs">
          <BriefcaseMedical className="h-4 w-4 text-teal-700" />
          <span>
            Signed in: <strong>{currentEmployee.fullName}</strong> ({currentEmployee.employeeId} •{" "}
            {currentEmployee.department})
          </span>
        </div>
      </div>

      {/* KPI Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>On-Hand Inventory Capital</span>
            <IndianRupee className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatInr(totalInventoryCapitalInr)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Kept lean via JIT & small-batch replenishment
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>JIT Distributor SKUs</span>
            <Truck className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {jitCount} / {products.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Dispatched on-demand from Medikabazaar / OEMs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Avg Orthopaedic Margin</span>
            <Layers className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{avgOrthoMargin}%</div>
          <p className="mt-1 text-xs text-slate-500">
            High-margin sweet spot with zero electronic returns
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Repeat Consumables / Orders</span>
            <ShieldCheck className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {consumablesCount} SKUs • {orders.length} Orders
          </div>
          <p className="mt-1 text-xs text-slate-500">
            30–60 day refill hook drives recurring revenue
          </p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Strict CDSCO Onboarding Form */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <PlusCircle className="h-5 w-5 text-teal-700" />
            Onboard New Medical Device (CDSCO Guardrail)
          </div>
          <p className="text-xs text-slate-600">
            Try submitting without a valid CDSCO license or unchecking verified manufacturer to test
            the regulatory block.
          </p>

          {submitStatus && (
            <div
              className={`rounded-xl border p-3 text-xs space-y-1 ${
                submitStatus.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {submitStatus.type === "error" ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {submitStatus.type === "error" ? "Compliance Gate Blocked Listing" : "SKU Published"}
              </div>
              <ul className="list-disc pl-5">
                {submitStatus.messages.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700">SKU *</label>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="MS-CLSA-099"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Risk Class</label>
                <select
                  value={riskClass}
                  onChange={(e) => setRiskClass(e.target.value as RiskClass)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                >
                  <option value="Class A">Class A</option>
                  <option value="Class B">Class B</option>
                  <option value="Orthopaedic Support">Orthopaedic Support</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Device Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Digital Arm BP Monitor Pro"
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700">Short Description *</label>
              <input
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Clinical feature summary"
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700">CDSCO License No.</label>
                <input
                  value={cdscoLicenseNumber}
                  onChange={(e) => setCdscoLicenseNumber(e.target.value)}
                  placeholder="MFG-MD-2025-CLSB-9012"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Manufacturer / OEM</label>
                <input
                  value={manufacturerName}
                  onChange={(e) => setManufacturerName(e.target.value)}
                  placeholder="Registered OEM Name"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Packaging Audit Notes</label>
              <input
                value={packagingVerificationNotes}
                onChange={(e) => setPackagingVerificationNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold text-slate-700">HSN Code</label>
                <input
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">GST %</label>
                <select
                  value={gstRatePercent}
                  onChange={(e) => setGstRatePercent(Number(e.target.value) as 5 | 12 | 18)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                >
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Category</label>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold text-slate-700">MRP (INR)</label>
                <input
                  type="number"
                  value={mrpInr}
                  onChange={(e) => setMrpInr(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">B2C Price</label>
                <input
                  type="number"
                  value={b2cPriceInr}
                  onChange={(e) => setB2cPriceInr(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Cost (INR)</label>
                <input
                  type="number"
                  value={estimatedCostInr}
                  onChange={(e) => setEstimatedCostInr(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-700">Sourcing Model</label>
                <select
                  value={sourcingModel}
                  onChange={(e) => setSourcingModel(e.target.value as SourcingModel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                >
                  <option value="JIT_DISTRIBUTOR">JIT Distributor</option>
                  <option value="SMALL_BATCH">Small Batch</option>
                  <option value="IN_STOCK">In Stock</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">On-Hand Units</label>
                <input
                  type="number"
                  min={0}
                  value={onHandUnits}
                  onChange={(e) => setOnHandUnits(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Distributor / OEM Source</label>
              <input
                value={distributorSource}
                onChange={(e) => setDistributorSource(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>

            <label className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isVerifiedSource}
                onChange={(e) => setIsVerifiedSource(e.target.checked)}
              />
              <span className="font-medium text-slate-800">
                Verified CDSCO-registered manufacturer or licensed importer
              </span>
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Validate CDSCO & Add to Catalog
            </button>
          </form>
        </section>

        {/* Unit Economics, JIT Table & Orders */}
        <div className="lg:col-span-3 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Unit Margin & JIT Inventory Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="py-2 px-2">SKU / Device</th>
                    <th className="py-2 px-2">Strategy</th>
                    <th className="py-2 px-2 text-right">B2C Price</th>
                    <th className="py-2 px-2 text-right">Gross Margin</th>
                    <th className="py-2 px-2 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const margin = getGrossMarginPercent(p.b2cPriceInr, p.estimatedCostInr);
                    return (
                      <tr key={p.id}>
                        <td className="py-2 px-2">
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {p.riskClass} • {p.distributorSource}
                          </div>
                        </td>
                        <td className="py-2 px-2">
                          {p.isHookDevice ? (
                            <span className="rounded bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                              Hook Device
                            </span>
                          ) : p.isConsumable ? (
                            <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                              Repeat Refill
                            </span>
                          ) : (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                              {p.sourcingModel === "JIT_DISTRIBUTOR" ? "JIT" : "Batch"}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold">
                          {formatInr(p.b2cPriceInr)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold">
                          <span className={margin >= 45 ? "text-emerald-700" : margin <= 20 ? "text-amber-700" : "text-slate-800"}>
                            {margin}%
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right font-mono">{p.onHandUnits}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Recent Order Ledger</h2>
            {orders.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                <AlertCircle className="h-4 w-4 text-slate-400" />
                No orders placed yet. Place a test order in GST Checkout to view live persisted invoices here.
              </div>
            ) : (
              <div className="space-y-2.5">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {order.orderId} • {order.organizationName || order.customerName}
                      </div>
                      <div className="text-slate-500">
                        {order.buyerMode} • {order.items.length} line(s) •{" "}
                        {order.buyerGstin ? `GSTIN ${order.buyerGstin}` : "Retail Invoice"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">{formatInr(order.grandTotalInr)}</div>
                      <div className="text-[11px] text-emerald-700">{order.paymentStatus}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Employee Management Section */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Users className="h-5 w-5 text-teal-700" />
                Employee Management Roster ({employees.length})
              </div>
            </div>

            {empMessage && (
              <div className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">
                {empMessage}
              </div>
            )}

            <div className="space-y-2">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {emp.fullName}{" "}
                      <span className="font-mono text-slate-500">({emp.employeeId})</span>
                    </div>
                    <div className="text-slate-500">
                      {emp.department} • {emp.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        emp.active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {emp.active ? "Active" : "Suspended"}
                    </span>
                    {emp.id !== currentEmployee.id && (
                      <button
                        type="button"
                        onClick={() => handleToggleEmployee(emp)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {emp.active ? "Suspend" : "Activate"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddEmployee}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs"
            >
              <div className="font-bold text-slate-800">Add Internal Employee Account</div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  required
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
                <input
                  required
                  value={newEmpId}
                  onChange={(e) => setNewEmpId(e.target.value.toUpperCase())}
                  placeholder="Employee ID (EMP-1003)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
                />
                <input
                  required
                  type="email"
                  value={newEmpEmail}
                  onChange={(e) => setNewEmpEmail(e.target.value)}
                  placeholder="Email (staff@medshield.in)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
                <input
                  required
                  value={newEmpPhone}
                  onChange={(e) => setNewEmpPhone(e.target.value)}
                  placeholder="Phone (+91-98...)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
                <select
                  value={newEmpDept}
                  onChange={(e) => setNewEmpDept(e.target.value as EmployeeDepartment)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                >
                  <option value="Compliance & QA">Compliance &amp; QA</option>
                  <option value="JIT Procurement">JIT Procurement</option>
                  <option value="Warehouse & Dispatch">Warehouse &amp; Dispatch</option>
                  <option value="Finance & GST">Finance &amp; GST</option>
                  <option value="Executive Ops">Executive Ops</option>
                </select>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={newEmpPass}
                  onChange={(e) => setNewEmpPass(e.target.value)}
                  placeholder="Temp Password (8+ chars)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                + Provision Employee Account
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
