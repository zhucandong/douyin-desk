"use client";

import { useRouter } from "next/navigation";

type Props = {
  accounts: { id: string; nickname: string }[];
  accountId: string;
  days: string;
};

export function ContentFilters({ accounts, accountId, days }: Props) {
  const router = useRouter();

  function update(nextAccount: string, nextDays: string) {
    const params = new URLSearchParams();
    if (nextAccount !== "all") params.set("accountId", nextAccount);
    params.set("days", nextDays);
    router.push(`/content?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <select
        className="rounded-lg border border-[var(--line)] bg-white/80 px-3 py-2 text-sm"
        value={accountId}
        onChange={(e) => update(e.target.value, days)}
      >
        <option value="all">全部账号</option>
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.nickname}
          </option>
        ))}
      </select>
      <select
        className="rounded-lg border border-[var(--line)] bg-white/80 px-3 py-2 text-sm"
        value={days}
        onChange={(e) => update(accountId, e.target.value)}
      >
        <option value="7">近 7 天</option>
        <option value="30">近 30 天</option>
      </select>
    </div>
  );
}
