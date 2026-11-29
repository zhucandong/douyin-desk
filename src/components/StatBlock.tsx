import { formatNumber, formatPercent } from "@/lib/format";

type Props = {
  label: string;
  value: number;
  hint?: string;
  kind?: "number" | "percent";
};

export function StatBlock({ label, value, hint, kind = "number" }: Props) {
  return (
    <div className="panel rounded-2xl p-4 md:p-5">
      <p className="text-xs uppercase tracking-[0.14em] text-[var(--ink-soft)]">
        {label}
      </p>
      <p className="display mt-2 text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {kind === "percent" ? formatPercent(value) : formatNumber(value)}
      </p>
      {hint ? (
        <p className="mt-2 text-sm text-[var(--ink-soft)]">{hint}</p>
      ) : null}
    </div>
  );
}
