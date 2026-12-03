
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import dns from "node:dns";
import * as schema from "./schema.js";

if (typeof dns?.setDefaultResultOrder === "function") {
  try {
    dns.setDefaultResultOrder("ipv4first");
  } catch (_) {}
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Disable prefetch as it is not supported for "Transaction" pool mode in Supabase
const poolOptions = {
  prepare: false,
  max: 15,
  idle_timeout: 20,
  connect_timeout: 10,
};

let client;
if (process.env.NODE_ENV !== "production") {
  if (!globalThis.postgresClient) {
    globalThis.postgresClient = postgres(connectionString, poolOptions);
  }
  client = globalThis.postgresClient;
} else {
  client = postgres(connectionString, poolOptions);
}

export { client };
export const db = drizzle(client, { schema });
