import { createConnection } from "node:net";
export type ScanResult = "CLEAN" | "LOCAL_UNSCANNED" | "INFECTED" | "ERROR";
export interface DocumentScanner {
  scan(data: Buffer): Promise<ScanResult>;
}
export class ClamAvScanner implements DocumentScanner {
  constructor(
    private host: string,
    private port: number,
    private timeout = 10000,
  ) {}
  scan(data: Buffer): Promise<ScanResult> {
    return new Promise((resolve) => {
      const socket = createConnection({ host: this.host, port: this.port });
      let output = Buffer.alloc(0),
        done = false;
      const finish = (value: ScanResult) => {
        if (done) return;
        done = true;
        socket.destroy();
        resolve(value);
      };
      socket.setTimeout(this.timeout, () => finish("ERROR"));
      socket.on("error", () => finish("ERROR"));
      socket.on("end", () => finish("ERROR"));
      socket.on("close", () => finish("ERROR"));
      socket.on("connect", () => {
        socket.write(Buffer.from("zINSTREAM\0"));
        for (let start = 0; start < data.length; start += 32768) {
          const chunk = data.subarray(start, start + 32768),
            length = Buffer.alloc(4);
          length.writeUInt32BE(chunk.length);
          socket.write(length);
          socket.write(chunk);
        }
        socket.write(Buffer.alloc(4));
      });
      socket.on("data", (chunk) => {
        output = Buffer.concat([
          output,
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk),
        ]);
        if (output.length > 4096) {
          finish("ERROR");
          return;
        }
        if (!output.includes(0)) return;
        const response = output.subarray(0, output.indexOf(0)).toString("utf8");
        finish(
          response === "stream: OK"
            ? "CLEAN"
            : /^stream: .+ FOUND$/.test(response)
              ? "INFECTED"
              : "ERROR",
        );
      });
    });
  }
}
