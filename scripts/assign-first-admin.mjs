import { resolve } from "node:path";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

const adminDirectory = resolve(process.cwd(), "apps/admin");
nextEnv.loadEnvConfig(adminDirectory);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const requestedEmail = process.argv[2]?.trim().toLowerCase() || process.env.FORMA_ADMIN_EMAIL?.trim().toLowerCase();

async function main() {
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Admin setup stopped: the existing admin environment must contain the Supabase URL and server-only service role key.");
    process.exitCode = 1;
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const users = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) {
      console.error(`Admin setup stopped: Supabase Auth user lookup failed (${error.name}${error.status ? `, status ${error.status}` : ""}).`);
      process.exitCode = 1;
      return;
    }
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }

  let candidate;
  if (requestedEmail) {
    candidate = users.find((user) => user.email?.toLowerCase() === requestedEmail);
    if (!candidate) {
      const { data, error } = await supabase.auth.admin.inviteUserByEmail(requestedEmail);
      if (error || !data.user) {
        console.error("Admin setup stopped: an Auth invitation could not be created for the selected email.");
        process.exitCode = 1;
        return;
      }
      candidate = data.user;
      console.log("Auth invitation created for the selected address.");
    }
  } else if (users.length === 1) {
    [candidate] = users;
  } else if (users.length === 0) {
    console.error("No Auth account exists. Run this script with the intended email address to send a Supabase Auth invitation.");
    process.exitCode = 2;
    return;
  } else {
    console.error(`Found ${users.length} Auth accounts. Run this script with the intended account email; no membership was changed.`);
    process.exitCode = 2;
    return;
  }

  const { error } = await supabase.from("admin_users").upsert(
    { user_id: candidate.id, created_by: null },
    { onConflict: "user_id", ignoreDuplicates: true },
  );
  if (error) {
    console.error("Auth account was identified, but administrator membership assignment failed. Confirm the migration is applied and the service role has database access.");
    process.exitCode = 1;
    return;
  }

  console.log("Administrator membership is assigned. No email address, user UUID, or credential was printed.");
}

await main();
