"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Account, AccountStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { formatNumber } from "@/lib/format";

const STATUS_OPTIONS: AccountStatus[] = ["active", "watch", "disabled"];
const COLORS = [
  "#0f766e",
  "#0369a1",
  "#b45309",
  "#1d4ed8",
  "#be185d",
  "#334155",
];

type Props = {
  initialAccounts: Account[];
  groups: string[];
};

const emptyForm = {
  nickname: "",
  douyin_id: "",
  bio: "",
  notes: "",
  group_name: "未分组",
  status: "active" as AccountStatus,
  followers: 0,
  avatar_color: COLORS[0],
};

export function AccountsClient({ initialAccounts, groups }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Account | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const visible = useMemo(() => {
    if (filter === "all") return initialAccounts;
    return initialAccounts.filter((a) => a.group_name === filter);
  }, [filter, initialAccounts]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(account: Account) {
    setEditing(account);
    setForm({
      nickname: account.nickname,
      douyin_id: account.douyin_id,
      bio: account.bio,
      notes: account.notes,
      group_name: account.group_name,
      status: account.status,
      followers: account.followers,
      avatar_color: account.avatar_color,
    });
    setError("");
    setOpen(true);
  }

  async function save() {
    setError("");
    const payload = {
      ...form,
      followers: Number(form.followers || 0),
    };
    const res = await fetch(
      editing ? `/api/accounts/${editing.id}` : "/api/accounts",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "保存失败");
      return;
    }
    setOpen(false);
    startTransition(() => router.refresh());
  }

  async function remove(id: string) {
    if (!confirm("确认删除该账号及其关联指标？")) return;
    await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    startTransition(() => router.refresh());
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-3xl font-semibold md:text-4xl">
            账号管理
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            约 10 个账号规模：分组、备注、状态均可手动维护
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white"
        >
          新增账号
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-md px-3 py-1.5 text-sm ${
            filter === "all"
              ? "bg-[var(--ink)] text-white"
              : "bg-white/70 text-[var(--ink-soft)]"
          }`}
        >
          全部
        </button>
        {groups.map((group) => (
          <button
            key={group}
            type="button"
            onClick={() => setFilter(group)}
            className={`rounded-md px-3 py-1.5 text-sm ${
              filter === group
                ? "bg-[var(--ink)] text-white"
                : "bg-white/70 text-[var(--ink-soft)]"
            }`}
          >
            {group}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((account) => (
          <article
            key={account.id}
            className="panel rounded-2xl p-4 transition hover:-translate-y-0.5"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ background: account.avatar_color }}
              >
                {account.nickname.slice(0, 1)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold">
                    {account.nickname}
                  </h2>
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent-deep)]">
                    {STATUS_LABELS[account.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  @{account.douyin_id} · {account.group_name} · 粉丝{" "}
                  {formatNumber(account.followers)}
                </p>
                <p className="mt-2 text-sm">{account.bio || "暂无简介"}</p>
                <p className="mt-2 text-xs text-[var(--ink-soft)]">
                  备注：{account.notes || "无"} · 数据来源：
                  {account.data_source === "sample" ? "样例" : account.data_source}
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => openEdit(account)}
                className="rounded-md border border-[var(--line)] bg-white/80 px-3 py-1.5 text-sm"
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => remove(account.id)}
                className="rounded-md px-3 py-1.5 text-sm text-[var(--danger)]"
              >
                删除
              </button>
            </div>
          </article>
        ))}
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-3 md:items-center">
          <div className="panel max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5">
            <h3 className="display text-xl font-semibold">
              {editing ? "编辑账号" : "新增账号"}
            </h3>
            <div className="mt-4 grid gap-3">
              {(
                [
                  ["nickname", "昵称"],
                  ["douyin_id", "抖音号"],
                  ["group_name", "分组"],
                  ["bio", "简介"],
                  ["notes", "备注"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="grid gap-1 text-sm">
                  <span className="text-[var(--ink-soft)]">{label}</span>
                  {key === "bio" || key === "notes" ? (
                    <textarea
                      className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
                      rows={2}
                      value={form[key]}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                    />
                  ) : (
                    <input
                      className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
                      value={form[key]}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                    />
                  )}
                </label>
              ))}
              <label className="grid gap-1 text-sm">
                <span className="text-[var(--ink-soft)]">粉丝数</span>
                <input
                  type="number"
                  className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
                  value={form.followers}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      followers: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-[var(--ink-soft)]">状态</span>
                <select
                  className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      status: e.target.value as AccountStatus,
                    }))
                  }
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-1 text-sm">
                <span className="text-[var(--ink-soft)]">头像色</span>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, avatar_color: color }))
                      }
                      className={`h-8 w-8 rounded-full border-2 ${
                        form.avatar_color === color
                          ? "border-[var(--ink)]"
                          : "border-transparent"
                      }`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            {error ? (
              <p className="mt-3 text-sm text-[var(--danger)]">{error}</p>
            ) : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm"
              >
                取消
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={save}
                className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-60"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
