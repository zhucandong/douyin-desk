import Link from "next/link";
import { SourceChart } from "@/components/SourceChart";
import { StatBlock } from "@/components/StatBlock";
import { TrendChart } from "@/components/TrendChart";
import { getDashboard } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const summary = await getDashboard(30);

  return (
    <div className="app-shell space-y-6">
      <section className="fade-up relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(204,251,241,0.35))] px-5 py-7 md:px-8 md:py-9">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_70%_40%,rgba(15,118,110,0.16),transparent_60%)]" />
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-deep)]">
          Douyin Desk · Sample Data Ready
        </p>
        <h1 className="display mt-3 max-w-2xl text-3xl font-semibold leading-tight md:text-5xl">
          抖音账号与数据看板
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[var(--ink-soft)] md:text-base">
          浏览量 → 意向客户 → 来源分布。导入后自动汇总，适合约 10
          个账号的日常复盘。当前为样例数据，无需抖音授权即可演示。
        </p>
        <div className="mt-5 h-1 w-28 rounded-full bg-[var(--accent)] hero-line" />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/import"
            className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-deep)]"
          >
            去导入数据
          </Link>
          <Link
            href="/accounts"
            className="rounded-lg border border-[var(--line)] bg-white/70 px-4 py-2.5 text-sm font-medium text-[var(--ink)]"
          >
            管理账号
          </Link>
        </div>
      </section>

      <section className="fade-up-delay grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatBlock label="播放量" value={summary.plays} hint="近 30 天合计" />
        <StatBlock
          label="曝光量"
          value={summary.impressions}
          hint="近 30 天合计"
        />
        <StatBlock
          label="意向客户"
          value={summary.intentLeads}
          hint="导入后自动汇总"
        />
        <StatBlock
          label="意向转化率"
          value={summary.conversionRate}
          kind="percent"
          hint={`${summary.accounts} 个在运营账号`}
        />
      </section>

      <section className="fade-up-delay-2 grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
        <TrendChart data={summary.trend} />
        <SourceChart data={summary.sourceDistribution} />
      </section>

      <section className="panel rounded-2xl p-4 md:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="display text-xl font-semibold">账号对比</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              按播放量排序，快速看谁在贡献意向
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-[var(--ink-soft)]">
              <tr className="border-b border-[var(--line)]">
                <th className="px-2 py-3 font-medium">账号</th>
                <th className="px-2 py-3 font-medium">分组</th>
                <th className="px-2 py-3 font-medium">播放</th>
                <th className="px-2 py-3 font-medium">曝光</th>
                <th className="px-2 py-3 font-medium">意向</th>
              </tr>
            </thead>
            <tbody>
              {summary.accountRanking.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[var(--line)] last:border-none"
                >
                  <td className="px-2 py-3 font-medium">{row.nickname}</td>
                  <td className="px-2 py-3 text-[var(--ink-soft)]">
                    {row.group_name}
                  </td>
                  <td className="px-2 py-3">{formatNumber(row.plays)}</td>
                  <td className="px-2 py-3">{formatNumber(row.impressions)}</td>
                  <td className="px-2 py-3">{formatNumber(row.intent_leads)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
