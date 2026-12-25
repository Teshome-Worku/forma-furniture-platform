import { resolve } from "node:path";
import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(resolve(process.cwd(), "apps/admin"));

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function readHidden(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    throw new Error("A VS Code terminal is required to securely enter the hidden password.");
  }

  return new Promise((resolvePrompt, rejectPrompt) => {
    const previousRawMode = process.stdin.isRaw;
    process.stdout.write(prompt);
    emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let value = "";

    const cleanup = () => {
      process.stdin.off("keypress", onKeypress);
      process.stdin.setRawMode(previousRawMode ?? false);
      process.stdout.write("\n");
    };
    const onKeypress = (character, key = {}) => {
      if (key.ctrl && key.name === "c") {
        cleanup();
        rejectPrompt(new Error("Setup cancelled."));
      } else if (key.name === "return" || key.name === "enter") {
        cleanup();
        resolvePrompt(value);
      } else if (key.name === "backspace") {
        value = value.slice(0, -1);
      } else if (!key.ctrl && !key.meta && character) {
        value += character;
      }
    };
    process.stdin.on("keypress", onKeypress);
  });
}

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
    ].filter(([, value]) => !value).map(([name]) => name);
    if (missing.length) {
      console.error(`Missing local environment variable(s): ${missing.join(", ")}`);
      process.exitCode = 1;
    } else {
      console.log("Required local Supabase environment variables are available. Values were not displayed.");
    }
    return;
  }

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in apps/admin/.env.local, then rerun this command. Do not paste either value into chat.");
    process.exitCode = 1;
    return;
  }

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (question) => prompt.question(question);
  try {
    const fullName = (await ask("Full name: ")).trim();
    const email = (await ask("Email address: ")).trim().toLowerCase();
    prompt.close();
    if (!fullName) throw new Error("Full name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    const password = await readHidden("Password (hidden): ");
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const users = await listUsers(supabase);
    let user = users.find((candidate) => candidate.email?.toLowerCase() === email);

    if (user) {
      const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
        user_metadata: { ...user.user_metadata, full_name: fullName },
      });
      if (error || !data.user) {
        console.error("The existing Auth account was found, but its display name could not be updated. No membership was changed.");
        process.exitCode = 1;
        return;
      }
      user = data.user;
      console.log("An Auth account already exists for this address. Its password was left unchanged; the full name was updated.");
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
      console.error("The Auth account is present, but administrator membership assignment failed. Verify the applied admin_memberships migration and service-role access.");
      process.exitCode = 1;
      return;
    }
    console.log("Administrator account setup completed. No password, email address, user UUID, or key was printed.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Administrator setup failed.");
    process.exitCode = 1;
  } finally {
    prompt.close();
  }
}

await main();
