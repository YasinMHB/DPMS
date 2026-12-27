import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  apiPath,
  get,
  post,
  patch,
  query,
  request,
  upload,
  errorMessage,
} from "./client";
import { createResource } from "./resource";
afterEach(() => vi.unstubAllGlobals());
describe("live API transport", () => {
  it("uses same-origin cookies, no-store and JSON writes", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ id: "saved" }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetcher);
    expect(
      await patch("/complaints/example/draft", {
        expectedRevision: 2,
        draft: {},
      }),
    ).toEqual({ id: "saved" });
    const [path, init] = fetcher.mock.calls[0];
    expect(path).toBe("/api/complaints/example/draft");
    expect(init).toMatchObject({
      method: "PATCH",
      credentials: "include",
      cache: "no-store",
      body: '{"expectedRevision":2,"draft":{}}',
    });
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
  });
  it("handles a no-content response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    );
    expect(await post("/auth/sign-out")).toBeUndefined();
  });
  it("preserves field errors and retry timing", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              error: "VALIDATION_ERROR",
              fields: ["data.email"],
            }),
            { status: 400, headers: { "Retry-After": "8" } },
          ),
        ),
    );
    await expect(get("/me")).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
      fields: ["data.email"],
      retryAfter: 8,
    });
  });
  it("rejects HTML errors safely", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Unavailable", { status: 502 })),
    );
    await expect(get("/me")).rejects.toMatchObject({
      status: 502,
      code: "REQUEST_FAILED",
    });
  });
  it("handles malformed error JSON without rendering objects", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              error: { private: "ignored" },
              fields: [1, "email"],
            }),
            { status: 400 },
          ),
        ),
    );
    await expect(get("/me")).rejects.toMatchObject({
      code: "REQUEST_FAILED",
      fields: ["email"],
    });
  });
  it("reports network failure without a mock fallback", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));
    await expect(get("/complaints")).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });
  it("distinguishes caller cancellation", async () => {
    const controller = new AbortController();
    controller.abort();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("cancel", "AbortError")),
    );
    await expect(
      request("/me", { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
  it("validates upload size before making a request", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(
      upload("/documents", new File([], "empty.pdf"), "OTHER"),
    ).rejects.toMatchObject({ status: 413 });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("sends original upload bytes and encoded metadata", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ id: "document" })));
    vi.stubGlobal("fetch", fetcher);
    const file = new File(["%PDF-1.7"], "Evidence name.pdf", {
      type: "application/pdf",
    });
    await upload("/registrations/test/documents", file, "OPERATING_LICENSE");
    expect(fetcher.mock.calls[0][1]).toMatchObject({
      body: file,
      headers: {
        "Content-Type": "application/octet-stream",
        "X-File-Name": "Evidence%20name.pdf",
        "X-File-Type": "application/pdf",
        "X-Document-Purpose": "OPERATING_LICENSE",
      },
    });
  });
  it("prevents external API targets and encodes queries", () => {
    expect(() => apiPath("https://example.com")).toThrow();
    expect(() => apiPath("//example.com")).toThrow();
    expect(
      query("/public/organizations", { q: "A & B", page: 2, limit: 20 }),
    ).toBe("/public/organizations?q=A+%26+B&page=2&limit=20");
  });
  it("explains stale revisions without claiming a save", () => {
    expect(errorMessage(new ApiError(409, "REVISION_CONFLICT"))).toContain(
      "Reload",
    );
  });
  it("ignores stale responses when a resource reload overlaps", async () => {
    let first: (r: Response) => void = () => {};
    const fetcher = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            first = resolve;
          }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ revision: 2 })));
    vi.stubGlobal("fetch", fetcher);
    const resource = createResource<{ revision: number }>(
        "/registrations/example",
      ),
      old = resource.load();
    await resource.load();
    first(new Response(JSON.stringify({ revision: 1 })));
    await old;
    expect(resource.snapshot()).toMatchObject({
      status: "ready",
      data: { revision: 2 },
    });
  });
});
