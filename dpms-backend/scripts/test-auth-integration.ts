// Tests create a uniquely named temporary database on the configured local PG19
// server, then remove only that newly created database. dpms_db is never mutated.
export {};
const child = Bun.spawn(
  [process.execPath, "test", "tests/auth.integration.test.ts"],
  {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "development", DPMS_DEV_DISABLE_2FA: "false", RUN_AUTH_INTEGRATION: "true" },
    stdout: "inherit",
    stderr: "inherit",
  },
);
process.exitCode = await child.exited;
