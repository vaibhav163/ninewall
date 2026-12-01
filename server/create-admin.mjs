#!/usr/bin/env node
// Create the FIRST admin (owner) account for the Ninewall admin panel.
//
// Usage (password is read from env, never typed into code or committed):
//   ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-long-password' node server/create-admin.mjs
//   ADMIN_NAME='Malik' ADMIN_EMAIL=... ADMIN_PASSWORD=... node server/create-admin.mjs
//
// Refuses to run if an admin already exists (add more employees from the
// admin panel itself: Employees section). Password must be 10+ characters.
import { getUsers, createUser } from "./lib/auth.mjs";

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = (process.env.ADMIN_NAME || "Owner").trim();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Set ADMIN_EMAIL to a valid email address.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("ADMIN_PASSWORD must be at least 10 characters. Refusing to create a weak admin.");
  process.exit(1);
}
const users = getUsers();
if (users.some((u) => u.role === "admin")) {
  console.error("An admin account already exists. Add more employees from the admin panel (Employees section).");
  process.exit(1);
}
if (users.some((u) => u.email === email)) {
  console.error("A user with this email already exists.");
  process.exit(1);
}
const user = createUser({ name, email, password, role: "admin" });
console.log(`Admin created: ${user.email} (role: admin). Now log in at /admin on the running server.`);
