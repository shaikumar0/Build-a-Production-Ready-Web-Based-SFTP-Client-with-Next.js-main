import { NextRequest, NextResponse } from "next/server";
import Busboy from "busboy";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { getWriteStream, SftpApiError } from "@/lib/sftp";

const MAX_BYTES = 100 * 1024 * 1024; // 100MB

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Content-Type must be multipart/form-data" }, { status: 400 });
  }

  if (!req.body) {
    return NextResponse.json({ error: "Request body is empty" }, { status: 400 });
  }

  const headers = Object.fromEntries(req.headers.entries());
  const busboy = Busboy({ headers, limits: { fileSize: MAX_BYTES } });

  let targetDir: string | null = null;
  let savedPath = "";
  let uploadError: Error | null = null;
  let uploadPromise: Promise<void> | null = null;

  busboy.on("field", (name, value) => {
    if (name === "path") {
      targetDir = value;
    }
  });

  busboy.on("file", (name, file, info) => {
    if (name !== "file") {
      file.resume();
      return;
    }

    if (!targetDir) {
      uploadError = new Error("Missing path field");
      file.resume();
      return;
    }

    const destination = `${targetDir.replace(/\\/g, "/")}/${info.filename}`;
    savedPath = destination;

    uploadPromise = (async () => {
      const writeStream = await getWriteStream(destination);
      await pipeline(file, writeStream);
      if ((file as any).truncated) {
        throw new Error("File too large");
      }
    })();
  });

  busboy.on("error", (err) => {
    uploadError = err instanceof Error ? err : new Error(String(err));
  });

  const nodeStream = Readable.fromWeb(req.body as any);
  const finished = new Promise<void>((resolve, reject) => {
    busboy.on("finish", () => resolve());
    busboy.on("close", () => resolve());
    busboy.on("error", (err) => reject(err));
  });

  nodeStream.pipe(busboy);

  try {
    await finished;
    if (uploadPromise) {
      await uploadPromise;
    }
    if (uploadError) {
      throw uploadError;
    }
  } catch (error) {
    const message = (error as Error).message || "Upload failed";
    if (message.includes("too large") || message.includes("File too large")) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }
    if (error instanceof SftpApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (message === "Missing path field") {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }

  if (!savedPath) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  return NextResponse.json(
    {
      message: "File uploaded successfully",
      filePath: savedPath
    },
    { status: 201 }
  );
}
