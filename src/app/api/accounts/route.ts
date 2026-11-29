import { NextResponse } from "next/server";
import { createAccount, listAccounts, listGroups } from "@/lib/data";
import type { AccountStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const group = searchParams.get("group") || undefined;
  const [accounts, groups] = await Promise.all([
    listAccounts(group),
    listGroups(),
  ]);
  return NextResponse.json({ accounts, groups });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body?.nickname || !body?.douyin_id) {
    return NextResponse.json(
      { error: "nickname and douyin_id are required" },
      { status: 400 },
    );
  }
  try {
    const account = await createAccount({
      nickname: String(body.nickname),
      douyin_id: String(body.douyin_id),
      bio: body.bio ? String(body.bio) : "",
      notes: body.notes ? String(body.notes) : "",
      group_name: body.group_name ? String(body.group_name) : "未分组",
      status: (body.status as AccountStatus) || "active",
      followers: Number(body.followers || 0),
      avatar_color: body.avatar_color ? String(body.avatar_color) : undefined,
    });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "create failed" },
      { status: 400 },
    );
  }
}
