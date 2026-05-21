import { NextRequest, NextResponse } from "next/server";
import { deleteResource, SftpApiError } from "@/lib/sftp";

export async function DELETE(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path");
  if (!path) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    await deleteResource(path);
    return NextResponse.json({ message: "Resource deleted successfully", path }, { status: 200 });
  } catch (error) {
    if (error instanceof SftpApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
