export {};
const processHandle = Bun.spawn(
  [process.execPath, "test", "tests/workflows.integration.test.ts"],
  {
    cwd: process.cwd(),
    env: { ...process.env, RUN_WORKFLOW_INTEGRATION: "true" },
    stdout: "inherit",
    stderr: "inherit",
  },
);
process.exitCode = await processHandle.exited;
