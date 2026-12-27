import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import { resolve, dirname, sep } from "node:path";
export interface DocumentStorage {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer>;
  remove(key: string): Promise<void>;
}
export class LocalDocumentStorage implements DocumentStorage {
  private root: string;
  constructor(root = resolve(".local/uploads")) {
    this.root = resolve(root);
  }
  private path(key: string) {
    if (!/^(registrations|complaints|compliance|breaches|corrective-actions)\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.bin$/.test(key))
      throw new Error("Invalid storage key");
    const path = resolve(this.root, key);
    if (!path.startsWith(this.root + sep))
      throw new Error("Invalid storage key");
    return path;
  }
  async put(key: string, data: Buffer) {
    const path = this.path(key);
    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    await writeFile(path, data, { flag: "wx", mode: 0o600 });
  }
  async get(key: string) {
    return readFile(this.path(key));
  }
  async remove(key: string) {
    await unlink(this.path(key));
  }
}
