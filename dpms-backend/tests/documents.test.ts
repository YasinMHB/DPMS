import { test, expect } from "bun:test";
import { createServer } from "node:net";
import { validateFile } from "../src/modules/documents/document-service";
import { ClamAvScanner } from "../src/modules/documents/document-scanner";
import { readDocumentSettings } from "../src/config/documents-env";
const pdf = Buffer.from("%PDF-1.7\nFictional test only\n%%EOF");
test("uploads reject mismatched types, unsafe names and oversize bytes", () => {
  expect(() =>
    validateFile("evidence.pdf", "application/pdf", pdf),
  ).not.toThrow();
  expect(() => validateFile("../escape.pdf", "application/pdf", pdf)).toThrow(
    "INVALID_FILE_NAME",
  );
  expect(() => validateFile("evidence.png", "image/png", pdf)).toThrow(
    "UNSUPPORTED_OR_MISMATCHED_FILE",
  );
  expect(() =>
    validateFile(
      "large.pdf",
      "application/pdf",
      Buffer.alloc(5 * 1024 * 1024 + 1),
    ),
  ).toThrow("INVALID_FILE_SIZE");
  expect(() =>
    readDocumentSettings({
      NODE_ENV: "production",
      DOCUMENT_SCAN_MODE: "development",
    }),
  ).toThrow("Production uploads require ClamAV");
});
test("ClamAV streaming framing and fail-closed result mapping", async () => {
  for (const [response, expected] of [
    ["stream: OK\0", "CLEAN"],
    ["stream: Fixture FOUND\0", "INFECTED"],
    ["stream: unavailable ERROR\0", "ERROR"],
  ] as const) {
    let received = Buffer.alloc(0);
    const server = createServer((socket) => {
      socket.on("data", (part) => {
          received = Buffer.concat([received, Buffer.isBuffer(part)?part:Buffer.from(part)]);
        if (received.length >= pdf.length + 18) socket.write(response);
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    try {
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("No scanner fixture address");
      const result = await new ClamAvScanner(
        "127.0.0.1",
        address.port,
        2000,
      ).scan(pdf);
      expect(result).toBe(expected);
      expect(received.subarray(0, 10).toString()).toBe("zINSTREAM\0");
      expect(received.readUInt32BE(10)).toBe(pdf.length);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  }
});
