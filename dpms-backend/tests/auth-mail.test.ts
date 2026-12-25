import { test, expect } from "bun:test";
import { mkdtemp, readdir, readFile, unlink, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMailDelivery } from "../src/modules/auth/auth-mail";
import { readAuthSettings } from "../src/config/auth-env";

test("local outbox writes an isolated message and cannot be used in production", async () => {
  const directory = await mkdtemp(join(tmpdir(), "dpms-auth-mail-"));
  const settings = readAuthSettings({
    NODE_ENV: "test",
    BETTER_AUTH_SECRET: "ExampleSecretForAnIsolatedTestOnly123456789",
    BETTER_AUTH_URL: "http://localhost:5000",
  });
  try {
    await createMailDelivery(settings, directory).send({
      to: "test@dpms.example",
      subject: "Test delivery",
      text: "Synthetic message, not a working verification token.",
    });
    const files = await readdir(directory);
    expect(files.length).toBe(1);
    const message = JSON.parse(
      await readFile(join(directory, files[0]), "utf8"),
    );
    expect(message.to).toBe("test@dpms.example");
    expect(message.subject).toBe("Test delivery");
    expect(() =>
      createMailDelivery({ ...settings, NODE_ENV: "production" }, directory),
    ).toThrow("disabled in production");
  } finally {
    for (const file of await readdir(directory))
      await unlink(join(directory, file));
    await rmdir(directory);
  }
});
