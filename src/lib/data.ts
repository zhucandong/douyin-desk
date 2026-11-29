import { ensureSeeded } from "./seed";
import { newId, sql } from "./db";
import type {
  Account,
  AccountStatus,
  ContentItem,
  DashboardSummary,
  ImportJob,
  SourceType,
} from "./types";

async function ready() {
  await ensureSeeded();
}

export async function listAccounts(group?: string): Promise<Account[]> {
  await ready();
  if (group && group !== "all") {
    return sql<Account>(
      "select * from accounts where group_name = $1 order by updated_at desc",
      [group],
    );
  }
  return sql<Account>("select * from accounts order by updated_at desc");
}

export async function listGroups(): Promise<string[]> {
  await ready();
  const rows = await sql<{ group_name: string }>(
    "select distinct group_name from accounts order by group_name",
  );
  return rows.map((r) => r.group_name);
}

export async function getAccount(id: string): Promise<Account | null> {
  await ready();
  const rows = await sql<Account>("select * from accounts where id = $1", [id]);
  return rows[0] ?? null;
}

export async function createAccount(input: {
  nickname: string;
  douyin_id: string;
  bio?: string;
  notes?: string;
  group_name?: string;
  status?: AccountStatus;
  followers?: number;
  avatar_color?: string;
}): Promise<Account> {
  await ready();
  const id = newId("acc");
  await sql(
    `insert into accounts (
      id, nickname, douyin_id, avatar_color, bio, notes, group_name, status, followers, data_source
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      id,
      input.nickname.trim(),
      input.douyin_id.trim(),
      input.avatar_color || "#0f766e",
      input.bio?.trim() || "",
      input.notes?.trim() || "",
      input.group_name?.trim() || "未分组",
      input.status || "active",
      input.followers ?? 0,
      "manual",
    ],
  );
  const account = await getAccount(id);
  if (!account) throw new Error("Failed to create account");
  return account;
}

export async function updateAccount(
  id: string,
  input: Partial<{
    nickname: string;
    douyin_id: string;
    bio: string;
    notes: string;
    group_name: string;
    status: AccountStatus;
    followers: number;
    avatar_color: string;
  }>,
): Promise<Account> {
  await ready();
  const current = await getAccount(id);
  if (!current) throw new Error("Account not found");
  await sql(
    `update accounts set
      nickname = $2,
      douyin_id = $3,
      bio = $4,
      notes = $5,
      group_name = $6,
      status = $7,
      followers = $8,
      avatar_color = $9,
      updated_at = now()
    where id = $1`,
    [
      id,
      input.nickname?.trim() ?? current.nickname,
      input.douyin_id?.trim() ?? current.douyin_id,
      input.bio ?? current.bio,
      input.notes ?? current.notes,
      input.group_name?.trim() ?? current.group_name,
      input.status ?? current.status,
      input.followers ?? current.followers,
      input.avatar_color ?? current.avatar_color,
    ],
  );
  const account = await getAccount(id);
  if (!account) throw new Error("Account not found after update");
  return account;
}

export async function deleteAccount(id: string): Promise<void> {
  await ready();
  await sql("delete from accounts where id = $1", [id]);
}

export async function getDashboard(days = 30): Promise<DashboardSummary> {
  await ready();
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (days - 1));
  const sinceStr = since.toISOString().slice(0, 10);

  const totals = await sql<{
    plays: number;
    impressions: number;
    intent_leads: number;
  }>(
    `select
      coalesce(sum(plays),0)::int as plays,
      coalesce(sum(impressions),0)::int as impressions,
      coalesce(sum(intent_leads),0)::int as intent_leads
     from daily_metrics where metric_date >= $1`,
    [sinceStr],
  );

  const accounts = await sql<{ c: number }>(
    "select count(*)::int as c from accounts where status != 'disabled'",
  );

  const sourceDistribution = await sql<{
    source_type: SourceType;
    lead_count: number;
  }>(
    `select source_type, coalesce(sum(lead_count),0)::int as lead_count
     from lead_sources where metric_date >= $1
     group by source_type order by lead_count desc`,
    [sinceStr],
  );

  const trend = await sql<{
    date: string;
    plays: number;
    impressions: number;
    intent_leads: number;
  }>(
    `select metric_date::text as date,
      coalesce(sum(plays),0)::int as plays,
      coalesce(sum(impressions),0)::int as impressions,
      coalesce(sum(intent_leads),0)::int as intent_leads
     from daily_metrics where metric_date >= $1
     group by metric_date order by metric_date`,
    [sinceStr],
  );

  const accountRanking = await sql<{
    id: string;
    nickname: string;
    group_name: string;
    plays: number;
    intent_leads: number;
    impressions: number;
  }>(
    `select a.id, a.nickname, a.group_name,
      coalesce(sum(m.plays),0)::int as plays,
      coalesce(sum(m.intent_leads),0)::int as intent_leads,
      coalesce(sum(m.impressions),0)::int as impressions
     from accounts a
     left join daily_metrics m on m.account_id = a.id and m.metric_date >= $1
     group by a.id, a.nickname, a.group_name
     order by plays desc`,
    [sinceStr],
  );

  const plays = totals[0]?.plays ?? 0;
  const impressions = totals[0]?.impressions ?? 0;
  const intentLeads = totals[0]?.intent_leads ?? 0;

  return {
    plays,
    impressions,
    intentLeads,
    accounts: accounts[0]?.c ?? 0,
    conversionRate: plays > 0 ? intentLeads / plays : 0,
    sourceDistribution,
    trend,
    accountRanking,
  };
}

export async function listContents(filters?: {
  accountId?: string;
  days?: number;
}): Promise<(ContentItem & { nickname: string })[]> {
  await ready();
  const days = filters?.days ?? 30;
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (days - 1));
  const sinceStr = since.toISOString().slice(0, 10);

  if (filters?.accountId) {
    return sql<ContentItem & { nickname: string }>(
      `select c.*, a.nickname
       from contents c join accounts a on a.id = c.account_id
       where c.account_id = $1 and c.published_at >= $2
       order by c.intent_leads desc, c.plays desc`,
      [filters.accountId, sinceStr],
    );
  }

  return sql<ContentItem & { nickname: string }>(
    `select c.*, a.nickname
     from contents c join accounts a on a.id = c.account_id
     where c.published_at >= $1
     order by c.intent_leads desc, c.plays desc`,
    [sinceStr],
  );
}

export async function listImportJobs(): Promise<ImportJob[]> {
  await ready();
  return sql<ImportJob>(
    "select * from import_jobs order by created_at desc limit 50",
  );
}

export type ImportRow = {
  douyin_id?: string;
  nickname?: string;
  metric_date?: string;
  plays?: number;
  impressions?: number;
  intent_leads?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  source_type?: SourceType;
  source_label?: string;
  lead_count?: number;
};

export async function importMetricRows(
  rows: ImportRow[],
  filename: string,
  mappedFields: Record<string, string>,
): Promise<ImportJob> {
  await ready();
  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of rows) {
    try {
      if (!row.metric_date) {
        skipped += 1;
        continue;
      }
      let account: Account | null = null;
      if (row.douyin_id) {
        const found = await sql<Account>(
          "select * from accounts where douyin_id = $1",
          [row.douyin_id.trim()],
        );
        account = found[0] ?? null;
      }
      if (!account && row.nickname) {
        const found = await sql<Account>(
          "select * from accounts where nickname = $1",
          [row.nickname.trim()],
        );
        account = found[0] ?? null;
      }
      if (!account && row.douyin_id) {
        account = await createAccount({
          nickname: row.nickname?.trim() || row.douyin_id.trim(),
          douyin_id: row.douyin_id.trim(),
          notes: "由导入自动创建",
        });
      }
      if (!account) {
        skipped += 1;
        continue;
      }

      const plays = Number(row.plays || 0);
      const impressions = Number(row.impressions || 0);
      const intent = Number(row.intent_leads || 0);

      const existing = await sql<{ id: string }>(
        "select id from daily_metrics where account_id = $1 and metric_date = $2",
        [account.id, row.metric_date],
      );

      if (existing[0]) {
        await sql(
          `update daily_metrics set
            plays = plays + $2,
            impressions = impressions + $3,
            intent_leads = intent_leads + $4,
            likes = likes + $5,
            comments = comments + $6,
            shares = shares + $7
           where id = $1`,
          [
            existing[0].id,
            plays,
            impressions,
            intent,
            Number(row.likes || 0),
            Number(row.comments || 0),
            Number(row.shares || 0),
          ],
        );
      } else {
        await sql(
          `insert into daily_metrics (
            id, account_id, metric_date, plays, impressions, intent_leads,
            likes, comments, shares, followers
          ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [
            newId("met"),
            account.id,
            row.metric_date,
            plays,
            impressions,
            intent,
            Number(row.likes || 0),
            Number(row.comments || 0),
            Number(row.shares || 0),
            account.followers,
          ],
        );
      }

      if (row.source_type && (row.lead_count || intent)) {
        await sql(
          `insert into lead_sources (
            id, account_id, metric_date, source_type, source_label, lead_count
          ) values ($1,$2,$3,$4,$5,$6)`,
          [
            newId("src"),
            account.id,
            row.metric_date,
            row.source_type,
            row.source_label || "",
            Number(row.lead_count || intent || 0),
          ],
        );
      }

      imported += 1;
    } catch (error) {
      skipped += 1;
      errors.push(error instanceof Error ? error.message : "unknown error");
    }
  }

  const status =
    imported === 0 ? "failed" : skipped > 0 ? "partial" : "success";
  const id = newId("imp");
  const message =
    status === "failed"
      ? `导入失败，跳过 ${skipped} 行。${errors[0] || ""}`
      : `成功导入 ${imported} 行，跳过 ${skipped} 行。看板已自动汇总。`;

  await sql(
    `insert into import_jobs (id, filename, status, row_count, mapped_fields, message)
     values ($1,$2,$3,$4,$5,$6)`,
    [id, filename, status, imported, JSON.stringify(mappedFields), message],
  );

  const jobs = await sql<ImportJob>("select * from import_jobs where id = $1", [
    id,
  ]);
  return jobs[0];
}
