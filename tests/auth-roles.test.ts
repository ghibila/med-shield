import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  authenticateUser,
  EMPLOYEE_INVITE_CODE,
  hashPassword,
  registerUser,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "../src/lib/auth";

const USERS_FILE = path.join(process.cwd(), "data", "users.json");

test("password hashing and timing-safe verification work", () => {
  const { salt, hash } = hashPassword("MedShield@2026");
  assert.equal(verifyPassword("MedShield@2026", salt, hash), true);
  assert.equal(verifyPassword("WrongPassword", salt, hash), false);
});

test("HMAC session tokens verify cleanly and reject tampering", () => {
  const token = signSessionToken({ id: "usr-emp-admin", role: "EMPLOYEE" });
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.userId, "usr-emp-admin");
  assert.equal(verified.role, "EMPLOYEE");

  const tampered = `${token.slice(0, -4)}AAAA`;
  assert.equal(verifySessionToken(tampered), null);
});

test("role-based login enforces expected portal role for B2C, B2B, and Employee", async () => {
  const b2cOk = await authenticateUser({
    email: "retail@medshield.in",
    password: "Retail@123",
    expectedRole: "B2C_RETAIL",
  });
  assert.equal(b2cOk.ok, true);

  const b2bOk = await authenticateUser({
    email: "procurement@citycareclinic.in",
    password: "Enterprise@123",
    expectedRole: "B2B_ENTERPRISE",
  });
  assert.equal(b2bOk.ok, true);

  const empOk = await authenticateUser({
    email: "ops.admin@medshield.in",
    password: "Employee@123",
    expectedRole: "EMPLOYEE",
  });
  assert.equal(empOk.ok, true);

  // Attempting B2C account on Employee portal must fail with role mismatch
  const wrongPortal = await authenticateUser({
    email: "retail@medshield.in",
    password: "Retail@123",
    expectedRole: "EMPLOYEE",
  });
  assert.equal(wrongPortal.ok, false);
});

test("registration enforces B2B GSTIN and Employee Invite Code, and persists valid users", async () => {
  let originalFile: string | null = null;
  try {
    originalFile = await fs.readFile(USERS_FILE, "utf8");
  } catch {
    originalFile = null;
  }

  try {
    const badB2b = await registerUser({
      role: "B2B_ENTERPRISE",
      fullName: "Test Clinic",
      email: "badclinic@example.in",
      phone: "+91-9800000001",
      password: "Password@123",
      organizationName: "Bad Clinic",
      gstin: "NOT_A_GSTIN",
    });
    assert.equal(badB2b.ok, false);

    const badEmp = await registerUser({
      role: "EMPLOYEE",
      fullName: "Unauthorized Staff",
      email: "unauthstaff@medshield.in",
      phone: "+91-9800000002",
      password: "Password@123",
      employeeId: "EMP-9999",
      department: "Compliance & QA",
      employeeInviteCode: "WRONG-CODE",
    });
    assert.equal(badEmp.ok, false);

    const goodEmp = await registerUser({
      role: "EMPLOYEE",
      fullName: "QA Tester",
      email: `qa.${Date.now()}@medshield.in`,
      phone: "+91-9800000003",
      password: "Password@123",
      employeeId: "EMP-1099",
      department: "Compliance & QA",
      employeeInviteCode: EMPLOYEE_INVITE_CODE,
    });
    assert.equal(goodEmp.ok, true);
  } finally {
    if (originalFile === null) {
      await fs.rm(USERS_FILE, { force: true });
    } else {
      await fs.writeFile(USERS_FILE, originalFile, "utf8");
    }
  }
});
