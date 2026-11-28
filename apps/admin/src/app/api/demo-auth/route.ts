import {NextResponse} from "next/server";

export async function POST() {
  const response = NextResponse.json({ok: true});
  response.cookies.set("finwisemy_admin_demo", "authorized", {httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 4});
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ok: true});
  response.cookies.set("finwisemy_admin_demo", "", {httpOnly: true, sameSite: "lax", path: "/", maxAge: 0});
  return response;
}
