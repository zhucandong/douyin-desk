"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { ImportJob, SourceType } from "@/lib/types";
import { SOURCE_LABELS } from "@/lib/types";

const FIELD_OPTIONS = [
  { key: "ignore", label: "忽略" },
  { key: "douyin_id", label: "抖音号" },
  { key: "nickname", label: "昵称" },
  { key: "metric_date", label: "日期" },
  { key: "plays", label: "播放量" },
  { key: "impressions", label: "曝光量" },
  { key: "intent_leads", label: "意向客户" },
  { key: "likes", label: "点赞" },
  { key: "comments", label: "评论" },
  { key: "shares", label: "分享" },
  { key: "source_type", label: "来源类型" },
  { key: "source_label", label: "来源备注" },
  { key: "lead_count", label: "来源意向数" },
] as const;

type FieldKey = (typeof FIELD_OPTIONS)[number]["key"];

const AUTO_MAP: Record<string, FieldKey> = {
  douyin_id: "douyin_id",
  抖音号: "douyin_id",
  nickname: "nickname",
  昵称: "nickname",
  metric_date: "metric_date",
  date: "metric_date",
  日期: "metric_date",
  plays: "plays",
  播放: "plays",
  播放量: "plays",
  impressions: "impressions",
  曝光: "impressions",
  曝光量: "impressions",
  intent_leads: "intent_leads",
  意向: "intent_leads",
  意向客户: "intent_leads",
  likes: "likes",
  点赞: "likes",
  comments: "comments",
  评论: "comments",
  shares: "shares",
  分享: "shares",
  source_type: "source_type",
  来源类型: "source_type",
  source_label: "source_label",
  来源: "source_label",
  lead_count: "lead_count",
};

type Props = { initialJobs: ImportJob[] };

function guessMapping(headers: string[]): Record<string, FieldKey> {
  const mapping: Record<string, FieldKey> = {};
  for (const header of headers) {
    mapping[header] = AUTO_MAP[header.trim()] || "ignore";
  }
  return mapping;
}

function normalizeSource(value: string): SourceType | undefined {
  const v = value.trim().toLowerCase();
  if (["group", "群", "群聊"].includes(v)) return "group";
  if (["video", "视频"].includes(v)) return "video";
  if (["account", "账号", "主页"].includes(v)) return "account";
  if (["other", "其他", "其它"].includes(v)) return "other";
  return undefined;
}

export function ImportClient({ initialJobs }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filename, setFilename] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [mapping, setMapping] = useState<Record<string, FieldKey>>({});
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState({
    douyin_id: "",
    nickname: "",
    metric_date: new Date().toISOString().slice(0, 10),
    plays: "",
    impressions: "",
    intent_leads: "",
    source_type: "video" as SourceType,
    source_label: "",
  });

  const preview = useMemo(() => rows.slice(0, 5), [rows]);

  async function parseFile(file: File) {
    setMessage("");
    setFilename(file.name);
    const lower = file.name.toLowerCase();

    if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
      const text = await file.text();
      const parsed = Papa.parse<Record<string, unknown>>(text, {
        header: true,
        skipEmptyLines: true,
      });
      const cols = parsed.meta.fields || [];
      setHeaders(cols);
      setRows(parsed.data);
      setMapping(guessMapping(cols));
      return;
    }

    if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });
      const cols = json[0] ? Object.keys(json[0]) : [];
      setHeaders(cols);
      setRows(json);
      setMapping(guessMapping(cols));
      return;
    }

    setMessage("仅支持 CSV / Excel 文件");
  }

  function mappedRows() {
    return rows.map((row) => {
      const out: Record<string, unknown> = {};
      for (const header of headers) {
        const field = mapping[header];
        if (!field || field === "ignore") continue;
        const raw = row[header];
        if (field === "source_type") {
          out[field] = normalizeSource(String(raw ?? ""));
        } else if (
          [
            "plays",
            "impressions",
            "intent_leads",
            "likes",
            "comments",
            "shares",
            "lead_count",
          ].includes(field)
        ) {
          out[field] = Number(String(raw ?? "0").replace(/,/g, "")) || 0;
        } else if (field === "metric_date") {
          const value = String(raw ?? "").trim();
          if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
            out[field] = value.slice(0, 10);
          } else if (typeof raw === "number") {
            const parsed = XLSX.SSF.parse_date_code(raw);
            if (parsed) {
              out[field] = `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(parsed.d).padStart(2, "0")}`;
            }
          } else {
            out[field] = value;
          }
        } else {
          out[field] = String(raw ?? "").trim();
        }
      }
      return out;
    });
  }

  async function submitMapped() {
    setMessage("");
    const payloadRows = mappedRows();
    const res = await fetch("/api/imports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: filename || "upload.csv",
        mappedFields: mapping,
        rows: payloadRows,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "导入失败");
      return;
    }
    setMessage(data.job?.message || "导入完成");
    setRows([]);
    setHeaders([]);
    startTransition(() => router.refresh());
  }

  async function submitManual() {
    setMessage("");
    const res = await fetch("/api/imports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: "manual-form.csv",
        mappedFields: {
          douyin_id: "douyin_id",
          metric_date: "metric_date",
          plays: "plays",
        },
        rows: [
          {
            douyin_id: manual.douyin_id,
            nickname: manual.nickname,
            metric_date: manual.metric_date,
            plays: Number(manual.plays || 0),
            impressions: Number(manual.impressions || 0),
            intent_leads: Number(manual.intent_leads || 0),
            source_type: manual.source_type,
            source_label: manual.source_label,
            lead_count: Number(manual.intent_leads || 0),
          },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "提交失败");
      return;
    }
    setMessage(data.job?.message || "已写入");
    startTransition(() => router.refresh());
  }

  function downloadTemplate() {
    const csv = Papa.unparse([
      {
        douyin_id: "xinghe_goods",
        nickname: "星河好物说",
        metric_date: "2026-11-20",
        plays: 12500,
        impressions: 18200,
        intent_leads: 36,
        source_type: "video",
        source_label: "爆款视频引流",
        lead_count: 36,
      },
    ]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "douyin-metrics-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-3xl font-semibold md:text-4xl">
            导入中心
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            上传创作者中心导出的 CSV/Excel，映射字段后自动汇总看板
          </p>
        </div>
        <button
          type="button"
          onClick={downloadTemplate}
          className="rounded-lg border border-[var(--line)] bg-white/80 px-4 py-2.5 text-sm"
        >
          下载模板
        </button>
      </div>

      <section className="panel rounded-2xl p-4 md:p-5">
        <h2 className="display text-xl font-semibold">上传文件</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          支持 .csv / .xlsx；导入历史会保留，便于回溯
        </p>
        <input
          type="file"
          accept=".csv,.txt,.xlsx,.xls"
          className="mt-4 block w-full text-sm"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void parseFile(file);
          }}
        />

        {headers.length > 0 ? (
          <div className="mt-5 space-y-4">
            <div>
              <h3 className="text-sm font-medium">字段映射</h3>
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                {headers.map((header) => (
                  <label
                    key={header}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-white/70 px-3 py-2 text-sm"
                  >
                    <span className="truncate">{header}</span>
                    <select
                      className="rounded border border-[var(--line)] bg-white px-2 py-1"
                      value={mapping[header] || "ignore"}
                      onChange={(e) =>
                        setMapping((prev) => ({
                          ...prev,
                          [header]: e.target.value as FieldKey,
                        }))
                      }
                    >
                      {FIELD_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
              <table className="min-w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[var(--ink-soft)]">
                    {headers.map((header) => (
                      <th key={header} className="px-3 py-2 font-medium">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx} className="border-b border-[var(--line)]">
                      {headers.map((header) => (
                        <td key={header} className="px-3 py-2">
                          {String(row[header] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              disabled={pending}
              onClick={submitMapped}
              className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              确认导入并汇总
            </button>
          </div>
        ) : null}
      </section>

      <section className="panel rounded-2xl p-4 md:p-5">
        <h2 className="display text-xl font-semibold">快速表单录入</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          没有导出文件时，可手工补一条日指标
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(
            [
              ["douyin_id", "抖音号"],
              ["nickname", "昵称（可选）"],
              ["metric_date", "日期"],
              ["plays", "播放量"],
              ["impressions", "曝光量"],
              ["intent_leads", "意向客户"],
              ["source_label", "来源备注"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="grid gap-1 text-sm">
              <span className="text-[var(--ink-soft)]">{label}</span>
              <input
                type={key === "metric_date" ? "date" : "text"}
                className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
                value={manual[key]}
                onChange={(e) =>
                  setManual((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </label>
          ))}
          <label className="grid gap-1 text-sm">
            <span className="text-[var(--ink-soft)]">来源类型</span>
            <select
              className="rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={manual.source_type}
              onChange={(e) =>
                setManual((prev) => ({
                  ...prev,
                  source_type: e.target.value as SourceType,
                }))
              }
            >
              {(Object.keys(SOURCE_LABELS) as SourceType[]).map((key) => (
                <option key={key} value={key}>
                  {SOURCE_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={submitManual}
          className="mt-4 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          提交单条
        </button>
      </section>

      {message ? (
        <p className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent-deep)]">
          {message}
        </p>
      ) : null}

      <section className="panel rounded-2xl p-4 md:p-5">
        <h2 className="display text-xl font-semibold">导入历史</h2>
        <div className="mt-3 space-y-3">
          {initialJobs.map((job) => (
            <article
              key={job.id}
              className="rounded-xl border border-[var(--line)] bg-white/60 px-4 py-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm">{job.filename}</strong>
                <span className="text-xs text-[var(--ink-soft)]">
                  {String(job.created_at).replace("T", " ").slice(0, 19)} ·{" "}
                  {job.status} · {job.row_count} 行
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{job.message}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
