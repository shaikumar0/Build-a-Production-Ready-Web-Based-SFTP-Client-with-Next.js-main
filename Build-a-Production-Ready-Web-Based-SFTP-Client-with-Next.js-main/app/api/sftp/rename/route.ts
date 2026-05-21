import { NextRequest, NextResponse } from "next/server";
import { renameResource, SftpApiError } from "@/lib/sftp";

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.fromPath !== "string" || typeof body.toPath !== "string") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    await renameResource(body.fromPath, body.toPath);
    return NextResponse.json(
      {
        message: "Resource renamed successfully",
        fromPath: body.fromPath,
        toPath: body.toPath
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SftpApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
