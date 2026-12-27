export {};
const child = Bun.spawn(
  [process.execPath, "test", "tests/certificates.integration.test.ts"],
  {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "development", DPMS_DEV_DISABLE_2FA: "false", RUN_CERTIFICATE_INTEGRATION: "true" },
    stdout: "inherit",
    stderr: "inherit",
  },
);
process.exitCode = await child.exited;
