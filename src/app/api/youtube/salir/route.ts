import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_TOKEN } from "@/lib/youtube";

export async function POST() {
  (await cookies()).delete(COOKIE_TOKEN);
  return NextResponse.json({ ok: true });
}
