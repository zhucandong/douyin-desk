export type AccountStatus = "active" | "watch" | "disabled";
export type SourceType = "group" | "video" | "account" | "other";
export type ImportStatus = "success" | "partial" | "failed";

export type Account = {
  id: string;
  nickname: string;
  douyin_id: string;
  avatar_color: string;
  bio: string;
  notes: string;
  group_name: string;
  status: AccountStatus;
  followers: number;
  bound_at: string;
  data_source: string;
  created_at: string;
  updated_at: string;
};

export type DailyMetric = {
  id: string;
  account_id: string;
  metric_date: string;
  plays: number;
  impressions: number;
  intent_leads: number;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
};

export type LeadSource = {
  id: string;
  account_id: string;
  metric_date: string;
  source_type: SourceType;
  source_label: string;
  lead_count: number;
};

export type ContentItem = {
  id: string;
  account_id: string;
  title: string;
  published_at: string;
  plays: number;
  likes: number;
  comments: number;
  shares: number;
  intent_leads: number;
};

export type ImportJob = {
  id: string;
  filename: string;
  status: ImportStatus;
  row_count: number;
  mapped_fields: string;
  message: string;
  created_at: string;
};

export type DashboardSummary = {
  plays: number;
  impressions: number;
  intentLeads: number;
  accounts: number;
  conversionRate: number;
  sourceDistribution: { source_type: SourceType; lead_count: number }[];
  trend: {
    date: string;
    plays: number;
    impressions: number;
    intent_leads: number;
  }[];
  accountRanking: {
    id: string;
    nickname: string;
    group_name: string;
    plays: number;
    intent_leads: number;
    impressions: number;
  }[];
};

export const SOURCE_LABELS: Record<SourceType, string> = {
  group: "群聊",
  video: "视频",
  account: "账号主页",
  other: "其他渠道",
};

export const STATUS_LABELS: Record<AccountStatus, string> = {
  active: "正常",
  watch: "待关注",
  disabled: "已停用",
};
