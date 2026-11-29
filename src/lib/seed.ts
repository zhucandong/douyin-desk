import { sql, newId } from "./db";

type SeedAccount = {
  nickname: string;
  douyin_id: string;
  avatar_color: string;
  bio: string;
  notes: string;
  group_name: string;
  status: "active" | "watch" | "disabled";
  followers: number;
};

const SAMPLE_ACCOUNTS: SeedAccount[] = [
  {
    nickname: "星河好物说",
    douyin_id: "xinghe_goods",
    avatar_color: "#0f766e",
    bio: "精选日用好物测评",
    notes: "主账号，周更 5 条",
    group_name: "种草测评",
    status: "active",
    followers: 128400,
  },
  {
    nickname: "南城生活馆",
    douyin_id: "nancheng_life",
    avatar_color: "#b45309",
    bio: "家居收纳与生活方式",
    notes: "周末流量较好",
    group_name: "种草测评",
    status: "active",
    followers: 86200,
  },
  {
    nickname: "青木职场笔记",
    douyin_id: "qingmu_work",
    avatar_color: "#1d4ed8",
    bio: "职场沟通与效率工具",
    notes: "意向转化最高",
    group_name: "职场成长",
    status: "active",
    followers: 54300,
  },
  {
    nickname: "白鹭读书室",
    douyin_id: "bailu_reads",
    avatar_color: "#7c2d12",
    bio: "商业书单精读",
    notes: "粉丝粘性强",
    group_name: "职场成长",
    status: "active",
    followers: 39100,
  },
  {
    nickname: "海屿旅行手记",
    douyin_id: "haiyu_trip",
    avatar_color: "#0369a1",
    bio: "小众目的地与行程模板",
    notes: "季节性强，旺季重点运营",
    group_name: "生活方式",
    status: "active",
    followers: 71200,
  },
  {
    nickname: "慢煮厨房",
    douyin_id: "manzhu_kitchen",
    avatar_color: "#9a3412",
    bio: "家常菜快手教程",
    notes: "评论区咨询多",
    group_name: "生活方式",
    status: "active",
    followers: 105800,
  },
  {
    nickname: "码上有招",
    douyin_id: "mashang_tips",
    avatar_color: "#334155",
    bio: "效率软件短教程",
    notes: "B 端线索来源",
    group_name: "工具效率",
    status: "active",
    followers: 47800,
  },
  {
    nickname: "极简桌面",
    douyin_id: "minimal_desk",
    avatar_color: "#0e7490",
    bio: "桌面布置与数码配件",
    notes: "待补齐人设脚本",
    group_name: "工具效率",
    status: "watch",
    followers: 22100,
  },
  {
    nickname: "暖冬母婴说",
    douyin_id: "nuandong_baby",
    avatar_color: "#be185d",
    bio: "科学育儿分享",
    notes: "合规文案需人工复核",
    group_name: "母婴亲子",
    status: "active",
    followers: 96300,
  },
  {
    nickname: "旧港复盘号",
    douyin_id: "jiugang_review",
    avatar_color: "#57534e",
    bio: "历史账号，仅保留数据",
    notes: "已停更，保留看板对比",
    group_name: "归档",
    status: "disabled",
    followers: 18400,
  },
];

const SOURCE_POOL: Array<{
  source_type: "group" | "video" | "account" | "other";
  source_label: string;
}> = [
  { source_type: "group", source_label: "私域运营群" },
  { source_type: "group", source_label: "新品体验群" },
  { source_type: "video", source_label: "爆款视频引流" },
  { source_type: "video", source_label: "合集置顶视频" },
  { source_type: "account", source_label: "主页简介链接" },
  { source_type: "account", source_label: "直播预告页" },
  { source_type: "other", source_label: "朋友推荐" },
  { source_type: "other", source_label: "线下活动" },
];

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export async function ensureSeeded(): Promise<void> {
  const existing = await sql<{ value: string }>(
    "select value from app_meta where key = $1",
    ["seeded"],
  );
  if (existing[0]?.value === "1") return;

  const count = await sql<{ c: number }>("select count(*)::int as c from accounts");
  if ((count[0]?.c ?? 0) > 0) {
    await sql(
      "insert into app_meta (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
      ["seeded", "1"],
    );
    return;
  }

  const accountIds: string[] = [];

  for (const account of SAMPLE_ACCOUNTS) {
    const id = newId("acc");
    accountIds.push(id);
    await sql(
      `insert into accounts (
        id, nickname, douyin_id, avatar_color, bio, notes, group_name,
        status, followers, bound_at, data_source
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9, now() - ($10 || ' days')::interval, $11)`,
      [
        id,
        account.nickname,
        account.douyin_id,
        account.avatar_color,
        account.bio,
        account.notes,
        account.group_name,
        account.status,
        account.followers,
        String(20 + (hash(account.douyin_id) % 40)),
        "sample",
      ],
    );
  }

  for (let i = 0; i < accountIds.length; i += 1) {
    const accountId = accountIds[i];
    const account = SAMPLE_ACCOUNTS[i];
    const base = 800 + (hash(account.douyin_id) % 2200);

    for (let day = 29; day >= 0; day -= 1) {
      const date = daysAgo(day);
      const wave = 1 + Math.sin((29 - day) / 4 + i) * 0.35;
      const weekendBoost = [0, 6].includes(new Date(date).getUTCDay())
        ? 1.25
        : 1;
      const plays = Math.round(base * wave * weekendBoost * (18 + (day % 5)));
      const impressions = Math.round(plays * (1.35 + ((day + i) % 4) * 0.08));
      const intent = Math.max(
        0,
        Math.round(plays * (0.004 + ((i + day) % 5) * 0.0008)),
      );
      const likes = Math.round(plays * 0.045);
      const comments = Math.round(plays * 0.006);
      const shares = Math.round(plays * 0.003);

      await sql(
        `insert into daily_metrics (
          id, account_id, metric_date, plays, impressions, intent_leads,
          likes, comments, shares, followers
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          newId("met"),
          accountId,
          date,
          plays,
          impressions,
          intent,
          likes,
          comments,
          shares,
          account.followers + (29 - day) * (20 + (i % 7)),
        ],
      );

      if (intent > 0 && day % 2 === 0) {
        let remaining = intent;
        const picks = SOURCE_POOL.slice((i + day) % 3, ((i + day) % 3) + 3);
        for (let s = 0; s < picks.length; s += 1) {
          const share =
            s === picks.length - 1
              ? remaining
              : Math.max(1, Math.floor(remaining / (picks.length - s)));
          remaining -= share;
          await sql(
            `insert into lead_sources (
              id, account_id, metric_date, source_type, source_label, lead_count
            ) values ($1,$2,$3,$4,$5,$6)`,
            [
              newId("src"),
              accountId,
              date,
              picks[s].source_type,
              picks[s].source_label,
              share,
            ],
          );
        }
      }
    }

    for (let c = 0; c < 4; c += 1) {
      const published = daysAgo(3 + c * 6 + (i % 3));
      const plays = 12000 + hash(`${account.douyin_id}-${c}`) % 88000;
      await sql(
        `insert into contents (
          id, account_id, title, published_at, plays, likes, comments, shares, intent_leads
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          newId("cnt"),
          accountId,
          [
            `${account.nickname}：本周必看清单`,
            `实测对比｜${account.group_name}选题 ${c + 1}`,
            `粉丝常问：${account.nickname}答疑`,
            `复盘笔记：这条为什么涨粉`,
          ][c],
          published,
          plays,
          Math.round(plays * 0.05),
          Math.round(plays * 0.008),
          Math.round(plays * 0.004),
          Math.round(plays * 0.005),
        ],
      );
    }
  }

  await sql(
    `insert into import_jobs (id, filename, status, row_count, mapped_fields, message)
     values ($1,$2,$3,$4,$5,$6)`,
    [
      newId("imp"),
      "sample_seed_bootstrap.csv",
      "success",
      300,
      JSON.stringify({
        account: "douyin_id",
        date: "metric_date",
        plays: "plays",
        impressions: "impressions",
        intent_leads: "intent_leads",
      }),
      "系统样例数据已写入，可直接演示看板（无需抖音授权）。",
    ],
  );

  await sql(
    "insert into app_meta (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    ["seeded", "1"],
  );
}
