import { NextRequest, NextResponse } from "next/server";
import { listDirectory, SftpApiError } from "@/lib/sftp";

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const entries = await listDirectory(path);
    return NextResponse.json(entries, { status: 200 });
  } catch (error) {
    if (error instanceof SftpApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
