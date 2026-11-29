import { NextResponse } from "next/server";
import { deleteAccount, getAccount, updateAccount } from "@/lib/data";
import type { AccountStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const account = await getAccount(id);
  if (!account) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ account });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  try {
    const account = await updateAccount(id, {
      nickname: body.nickname,
      douyin_id: body.douyin_id,
      bio: body.bio,
      notes: body.notes,
      group_name: body.group_name,
      status: body.status as AccountStatus | undefined,
      followers:
        body.followers === undefined ? undefined : Number(body.followers),
      avatar_color: body.avatar_color,
    });
    return NextResponse.json({ account });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "update failed" },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteAccount(id);
  return NextResponse.json({ ok: true });
}
