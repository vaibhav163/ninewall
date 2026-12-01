// Employee auth for the Ninewall admin panel.
// - Passwords: Node built-in crypto scrypt with a per-user random salt.
//   Stored as "saltHex:hashHex" — never plaintext.
// - Sessions: random 32-byte tokens; only the SHA-256 hash is stored in
//   server/data/sessions.json, with a 12-hour expiry.
import { scryptSync, randomBytes, createHash, timingSafeEqual, randomUUID } from "node:crypto";
import { readJson, writeJson } from "./data.mjs";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(String(password), salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(String(password), Buffer.from(saltHex, "hex"), 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");

export const getUsers = () => readJson("users.json", []);
export const saveUsers = (users) => writeJson("users.json", users);
const getSessions = () => readJson("sessions.json", []);
const saveSessions = (sessions) => writeJson("sessions.json", sessions);

export function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, active: u.active !== false, createdAt: u.createdAt };
}

export function createUser({ name, email, password, role }) {
  const users = getUsers();
  const user = {
    id: `user_${randomUUID().slice(0, 8)}`,
    name: String(name || "").trim(),
    email: String(email || "").trim().toLowerCase(),
    passwordHash: hashPassword(password),
    role: role === "admin" ? "admin" : "staff",
    active: true,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  return user;
}

// First-admin bootstrap: only when NO users exist and both env vars are set.
export function bootstrapAdminFromEnv() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return;
  if (getUsers().length > 0) return;
  if (password.length < 10) {
    console.warn("[ninewall] ADMIN_PASSWORD is shorter than 10 characters — first admin NOT created.");
    return;
  }
  createUser({ name: "Owner", email, password, role: "admin" });
  console.log(`[ninewall] First admin created from ADMIN_EMAIL env (${email}).`);
}

export function createSession(user) {
  const token = randomBytes(32).toString("hex");
  const sessions = getSessions().filter((s) => new Date(s.expiresAt).getTime() > Date.now());
  sessions.push({
    tokenHash: hashToken(token),
    userId: user.id,
    email: user.email,
    role: user.role,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
  });
  saveSessions(sessions);
  return token;
}

export function destroySession(token) {
  if (!token) return;
  saveSessions(getSessions().filter((s) => s.tokenHash !== hashToken(token)));
}

export function findSessionUser(token) {
  if (!token) return null;
  const sessions = getSessions();
  const s = sessions.find((x) => x.tokenHash === hashToken(token));
  if (!s) return null;
  if (new Date(s.expiresAt).getTime() <= Date.now()) {
    saveSessions(sessions.filter((x) => x !== s));
    return null;
  }
  const user = getUsers().find((u) => u.id === s.userId);
  if (!user || user.active === false) return null;
  return user;
}

function bearer(req) {
  const h = req.get("authorization") || "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : "";
}

// Middleware: any logged-in employee.
export function requireAuth(req, res, next) {
  const user = findSessionUser(bearer(req));
  if (!user) return res.status(401).json({ ok: false, error: "unauthorized" });
  req.user = user;
  req.sessionToken = bearer(req);
  next();
}

// Middleware: owner (admin role) only — employee management, deletes, publish.
export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ ok: false, error: "unauthorized" });
  if (req.user.role !== "admin") return res.status(403).json({ ok: false, error: "admin_only" });
  next();
}
