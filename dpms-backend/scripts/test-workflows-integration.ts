export {};
const processHandle = Bun.spawn(
  [process.execPath, "test", "tests/workflows.integration.test.ts"],
  {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "development", DPMS_DEV_DISABLE_2FA: "false", RUN_WORKFLOW_INTEGRATION: "true" },
    stdout: "inherit",
    stderr: "inherit",
  },
);
process.exitCode = await processHandle.exited;
