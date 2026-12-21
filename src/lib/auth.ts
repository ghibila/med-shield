import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { isValidGstin } from "@/lib/compliance";
import type {
  EmployeeDepartment,
  RegisterPayload,
  SessionUser,
  StoredUser,
  UserRole,
} from "@/types/auth";

export const SESSION_COOKIE_NAME = "medshield_session";
export const EMPLOYEE_INVITE_CODE = "MS-EMP-2026";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function getSigningSecret(): string {
  return process.env.AUTH_SECRET || "medshield-india-local-dev-hmac-secret-2026";
}

export function hashPassword(password: string, existingSalt?: string): {
  salt: string;
  hash: string;
} {
  const salt = existingSalt ?? crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function createSeedUser(
  base: Omit<StoredUser, "passwordHash" | "passwordSalt">,
  plainPassword: string
): StoredUser {
  const { salt, hash } = hashPassword(plainPassword, `seed-${base.id}`);
  return {
    ...base,
    passwordSalt: salt,
    passwordHash: hash,
  };
}

const SEEDED_USERS: StoredUser[] = [
  createSeedUser(
    {
      id: "usr-b2c-demo",
      role: "B2C_RETAIL",
      fullName: "Ananya Verma",
      email: "retail@medshield.in",
      phone: "+91-98200-11223",
      active: true,
      createdAt: "2026-01-10T09:00:00.000Z",
      defaultAddress: "Flat 704, Harmony Residency, Bandra West, Mumbai 400050",
    },
    "Retail@123"
  ),
  createSeedUser(
    {
      id: "usr-b2b-demo",
      role: "B2B_ENTERPRISE",
      fullName: "Dr. Rajesh Kulkarni",
      email: "procurement@citycareclinic.in",
      phone: "+91-98201-44556",
      active: true,
      createdAt: "2026-01-12T10:30:00.000Z",
      organizationName: "City Care Orthopaedic & Diagnostics Clinic",
      gstin: "27AABCU9603R1ZM",
      enterpriseLicenseRef: "MH-CLI-2025-88412",
      defaultAddress: "Plot 14, Sector 9, Vashi, Navi Mumbai, Maharashtra 400703",
    },
    "Enterprise@123"
  ),
  createSeedUser(
    {
      id: "usr-emp-admin",
      role: "EMPLOYEE",
      fullName: "Vikram Deshmukh",
      email: "ops.admin@medshield.in",
      phone: "+91-22-4000-0101",
      active: true,
      createdAt: "2026-01-05T08:00:00.000Z",
      employeeId: "EMP-1001",
      department: "Compliance & QA",
      designation: "Form MD-42 Compliance Lead",
    },
    "Employee@123"
  ),
  createSeedUser(
    {
      id: "usr-emp-jit",
      role: "EMPLOYEE",
      fullName: "Meera Nair",
      email: "jit.ops@medshield.in",
      phone: "+91-22-4000-0102",
      active: true,
      createdAt: "2026-01-06T08:00:00.000Z",
      employeeId: "EMP-1002",
      department: "JIT Procurement",
      designation: "Medikabazaar & OEM Fulfillment Manager",
    },
    "Employee@123"
  ),
];

export function sanitizeUser(user: StoredUser): SessionUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...safe } = user;
  return safe;
}

async function readStoredUsersFile(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [];
  }
}

async function writeStoredUsersFile(users: StoredUser[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function getAllUsers(): Promise<StoredUser[]> {
  const persisted = await readStoredUsersFile();
  const byId = new Map<string, StoredUser>();
  for (const user of SEEDED_USERS) {
    byId.set(user.id, user);
  }
  for (const user of persisted) {
    byId.set(user.id, user);
  }
  return Array.from(byId.values());
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const normalized = email.trim().toLowerCase();
  const users = await getAllUsers();
  return users.find((u) => u.email.toLowerCase() === normalized);
}

export async function findUserById(id: string): Promise<StoredUser | undefined> {
  const users = await getAllUsers();
  return users.find((u) => u.id === id);
}

export async function authenticateUser(params: {
  email: string;
  password: string;
  expectedRole?: UserRole;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const user = await findUserByEmail(params.email);
  if (!user || !verifyPassword(params.password, user.passwordSalt, user.passwordHash)) {
    return { ok: false, error: "Invalid email or password." };
  }
  if (!user.active) {
    return {
      ok: false,
      error: "This account has been deactivated. Contact Employee Management Ops.",
    };
  }
  if (params.expectedRole && user.role !== params.expectedRole) {
    const portalNames: Record<UserRole, string> = {
      B2C_RETAIL: "B2C / Retail",
      B2B_ENTERPRISE: "B2B / Enterprise",
      EMPLOYEE: "Employee Management",
    };
    return {
      ok: false,
      error: `This account belongs to ${portalNames[user.role]}. Please switch to the ${portalNames[user.role]} login tab.`,
    };
  }
  return { ok: true, user: sanitizeUser(user) };
}

export async function registerUser(
  payload: RegisterPayload,
  options?: { createdByEmployee?: boolean }
): Promise<{ ok: true; user: SessionUser } | { ok: false; errors: string[] }> {
  const errors: string[] = [];
  const email = (payload.email || "").trim().toLowerCase();
  const fullName = (payload.fullName || "").trim();
  const phone = (payload.phone || "").trim();
  const password = payload.password || "";

  if (!fullName) errors.push("Full name is required.");
  if (!email || !email.includes("@")) errors.push("Valid email address is required.");
  if (!phone || phone.length < 8) errors.push("Valid phone number is required.");
  if (password.length < 8) errors.push("Password must be at least 8 characters long.");

  if (payload.role === "B2B_ENTERPRISE") {
    if (!payload.organizationName?.trim()) {
      errors.push("Clinic, hospital, or enterprise name is required for B2B registration.");
    }
    if (!payload.gstin?.trim() || !isValidGstin(payload.gstin)) {
      errors.push("A valid 15-character Indian GSTIN is required for B2B Enterprise registration.");
    }
  }

  if (payload.role === "EMPLOYEE") {
    if (!payload.employeeId?.trim()) {
      errors.push("Employee ID (e.g., EMP-1005) is required for staff registration.");
    }
    if (!payload.department) {
      errors.push("Department is required for Employee Management accounts.");
    }
    if (!options?.createdByEmployee && payload.employeeInviteCode?.trim() !== EMPLOYEE_INVITE_CODE) {
      errors.push(`Valid internal Employee Invite Code is required (hint: ${EMPLOYEE_INVITE_CODE}).`);
    }
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    errors.push("An account with this email address already exists.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const { salt, hash } = hashPassword(password);
  const newUser: StoredUser = {
    id: `usr-${payload.role.toLowerCase()}-${Date.now()}`,
    role: payload.role,
    fullName,
    email,
    phone,
    active: true,
    createdAt: new Date().toISOString(),
    defaultAddress: payload.defaultAddress?.trim() || undefined,
    organizationName:
      payload.role === "B2B_ENTERPRISE" ? payload.organizationName?.trim() : undefined,
    gstin: payload.role === "B2B_ENTERPRISE" ? payload.gstin?.trim().toUpperCase() : undefined,
    enterpriseLicenseRef:
      payload.role === "B2B_ENTERPRISE" ? payload.enterpriseLicenseRef?.trim() || undefined : undefined,
    employeeId: payload.role === "EMPLOYEE" ? payload.employeeId?.trim().toUpperCase() : undefined,
    department: payload.role === "EMPLOYEE" ? (payload.department as EmployeeDepartment) : undefined,
    designation: payload.role === "EMPLOYEE" ? payload.designation?.trim() || "Operations Staff" : undefined,
    passwordSalt: salt,
    passwordHash: hash,
  };

  const persisted = await readStoredUsersFile();
  persisted.push(newUser);
  await writeStoredUsersFile(persisted);

  return { ok: true, user: sanitizeUser(newUser) };
}

export async function listEmployees(): Promise<SessionUser[]> {
  const all = await getAllUsers();
  return all.filter((u) => u.role === "EMPLOYEE").map(sanitizeUser);
}

export async function setEmployeeActiveStatus(
  targetUserId: string,
  active: boolean
): Promise<{ ok: boolean; employee?: SessionUser; error?: string }> {
  const all = await getAllUsers();
  const target = all.find((u) => u.id === targetUserId && u.role === "EMPLOYEE");
  if (!target) {
    return { ok: false, error: "Employee account not found." };
  }

  const updated: StoredUser = { ...target, active };
  const persisted = await readStoredUsersFile();
  const idx = persisted.findIndex((u) => u.id === targetUserId);
  if (idx >= 0) {
    persisted[idx] = updated;
  } else {
    persisted.push(updated);
  }
  await writeStoredUsersFile(persisted);
  return { ok: true, employee: sanitizeUser(updated) };
}

interface TokenPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(user: Pick<SessionUser, "id" | "role">): string {
  const payload: TokenPayload = {
    userId: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (!parsed.userId || !parsed.role || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) return null;
    const verified = verifySessionToken(raw);
    if (!verified) return null;
    const user = await findUserById(verified.userId);
    if (!user || !user.active) return null;
    return sanitizeUser(user);
  } catch {
    return null;
  }
}
