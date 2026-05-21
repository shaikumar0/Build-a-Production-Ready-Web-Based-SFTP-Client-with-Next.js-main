import { NextRequest, NextResponse } from "next/server";
import { getSftpStream, SftpApiError, statResource } from "@/lib/sftp";
import { Readable } from "node:stream";

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const stat = await statResource(path);
    const fileSize = stat.size ?? undefined;
    const fileName = path.split("/").pop() || "file";

    const nodeStream = await getSftpStream(path);
    console.log(`[download] stream created for ${path}`);

    req.signal.addEventListener("abort", () => {
      console.log(`[download] abort detected for ${path}, destroying stream`);
      nodeStream.destroy(new Error("Client aborted"));
    });

    nodeStream.on("close", () => {
      console.log(`[download] stream closed for ${path}`);
    });

    const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream;

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename=\"${fileName}\"`,
        ...(fileSize ? { "Content-Length": String(fileSize) } : {})
      }
    });
  } catch (error) {
    if (error instanceof SftpApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
