export {};
const child = Bun.spawn(
  [process.execPath, "test", "tests/complaints.integration.test.ts"],
  {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "development", DPMS_DEV_DISABLE_2FA: "false", RUN_COMPLAINT_INTEGRATION: "true" },
    stdout: "inherit",
    stderr: "inherit",
  },
);
process.exitCode = await child.exited;
