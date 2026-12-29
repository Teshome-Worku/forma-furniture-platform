import { resolve } from "node:path";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(resolve(process.cwd(), "apps/admin"));

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const fullName = process.env.FORMA_ADMIN_NAME?.trim();
const email = process.env.FORMA_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.FORMA_ADMIN_PASSWORD;

async function listUsers(supabase) {
  const users = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Supabase Auth account lookup failed.");
    users.push(...data.users);
    if (data.users.length < 1000) return users;
  }
}

async function main() {
  if (process.argv.includes("--check-env")) {
    const missing = [
      ["SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL)", supabaseUrl],
      ["SUPABASE_SERVICE_ROLE_KEY", serviceRoleKey],
      ["FORMA_ADMIN_NAME", fullName],
      ["FORMA_ADMIN_EMAIL", email],
      ["FORMA_ADMIN_PASSWORD", password],
    ].filter(([, value]) => !value).map(([name]) => name);
    if (missing.length) {
      console.error(`Missing local environment variable(s): ${missing.join(", ")}`);
      process.exitCode = 1;
    } else {
      console.log("All required local admin seed variables are available. Values were not displayed.");
    }
    return;
  }

  const missing = [
    ["SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL)", supabaseUrl],
    ["SUPABASE_SERVICE_ROLE_KEY", serviceRoleKey],
    ["FORMA_ADMIN_NAME", fullName],
    ["FORMA_ADMIN_EMAIL", email],
    ["FORMA_ADMIN_PASSWORD", password],
  ].filter(([, value]) => !value).map(([name]) => name);
  if (missing.length) {
    console.error(`Configure required variables in apps/admin/.env.local: ${missing.join(", ")}. No Supabase API calls were made.`);
    process.exitCode = 1;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("FORMA_ADMIN_EMAIL must be a valid email address. No Supabase API calls were made.");
    process.exitCode = 1;
    return;
  }
  if (password.length < 8) {
    console.error("FORMA_ADMIN_PASSWORD must contain at least 8 characters. No Supabase API calls were made.");
    process.exitCode = 1;
    return;
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const users = await listUsers(supabase);
    let user = users.find((candidate) => candidate.email?.toLowerCase() === email);

    if (user) {
      const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
        password,
        email_confirm: true,
        user_metadata: { ...user.user_metadata, full_name: fullName },
      });
      if (error || !data.user) {
        console.error("The existing Auth account was found, but its display name could not be updated. No membership was changed.");
        process.exitCode = 1;
        return;
      }
      user = data.user;
      console.log("An Auth account already exists. Its password and full name were updated.");
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (error || !data.user) {
        console.error("Supabase could not create the Auth account. No administrator membership was changed.");
        process.exitCode = 1;
        return;
      }
      user = data.user;
    }

    const { error: membershipError } = await supabase.from("admin_users").upsert(
      { user_id: user.id, created_by: null },
      { onConflict: "user_id", ignoreDuplicates: true },
    );
    if (membershipError) {
      const diagnostic = [membershipError.code, membershipError.message]
        .filter(Boolean)
        .join(": ");
      console.error(
        `The Auth account is present, but administrator membership assignment failed${diagnostic ? ` (${diagnostic})` : "."}`,
      );
      process.exitCode = 1;
      return;
    }
    console.log("Administrator account setup completed. No password, email address, user UUID, or key was printed.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Administrator setup failed.");
    process.exitCode = 1;
  }
}

await main();
