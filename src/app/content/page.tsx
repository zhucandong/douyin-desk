import { listAccounts, listContents } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { ContentFilters } from "@/components/ContentFilters";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ accountId?: string; days?: string }>;
};

export default async function ContentPage({ searchParams }: Props) {
  const params = await searchParams;
  const days = Number(params.days || 30);
  const accountId = params.accountId || undefined;
  const [contents, accounts] = await Promise.all([
    listContents({ accountId, days: [7, 30].includes(days) ? days : 30 }),
    listAccounts(),
  ]);

  return (
    <div className="app-shell space-y-5">
      <div>
        <h1 className="display text-3xl font-semibold md:text-4xl">
          内容表现
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          查看带来意向的内容，支持按账号与时间筛选
        </p>
      </div>

      <ContentFilters
        accounts={accounts.map((a) => ({ id: a.id, nickname: a.nickname }))}
        accountId={accountId || "all"}
        days={String([7, 30].includes(days) ? days : 30)}
      />

      <div className="panel overflow-x-auto rounded-2xl">
        <table className="min-w-full text-left text-sm">
          <thead className="text-[var(--ink-soft)]">
            <tr className="border-b border-[var(--line)]">
              <th className="px-4 py-3 font-medium">标题</th>
              <th className="px-4 py-3 font-medium">账号</th>
              <th className="px-4 py-3 font-medium">发布日</th>
              <th className="px-4 py-3 font-medium">播放</th>
              <th className="px-4 py-3 font-medium">点赞</th>
              <th className="px-4 py-3 font-medium">意向</th>
            </tr>
          </thead>
          <tbody>
            {contents.map((item) => (
              <tr
                key={item.id}
                className="border-b border-[var(--line)] last:border-none"
              >
                <td className="max-w-xs px-4 py-3 font-medium">{item.title}</td>
                <td className="px-4 py-3 text-[var(--ink-soft)]">
                  {item.nickname}
                </td>
                <td className="px-4 py-3">
                  {String(item.published_at).slice(0, 10)}
                </td>
                <td className="px-4 py-3">{formatNumber(item.plays)}</td>
                <td className="px-4 py-3">{formatNumber(item.likes)}</td>
                <td className="px-4 py-3">{formatNumber(item.intent_leads)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
