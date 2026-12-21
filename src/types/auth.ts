export type UserRole = "B2C_RETAIL" | "B2B_ENTERPRISE" | "EMPLOYEE";

export type EmployeeDepartment =
  | "Compliance & QA"
  | "JIT Procurement"
  | "Warehouse & Dispatch"
  | "Finance & GST"
  | "Executive Ops";

export interface BaseUser {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  active: boolean;
  createdAt: string;
  // B2C / B2B shipping defaults
  defaultAddress?: string;
  // B2B / Enterprise specific
  organizationName?: string;
  gstin?: string;
  enterpriseLicenseRef?: string;
  // Employee Management specific
  employeeId?: string;
  department?: EmployeeDepartment;
  designation?: string;
}

export interface StoredUser extends BaseUser {
  passwordHash: string;
  passwordSalt: string;
}

export type SessionUser = BaseUser;

export interface RegisterPayload {
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  defaultAddress?: string;
  organizationName?: string;
  gstin?: string;
  enterpriseLicenseRef?: string;
  employeeId?: string;
  department?: EmployeeDepartment;
  designation?: string;
  employeeInviteCode?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  B2C_RETAIL: "B2C / Retail",
  B2B_ENTERPRISE: "B2B / Enterprise",
  EMPLOYEE: "Employee Management",
};
