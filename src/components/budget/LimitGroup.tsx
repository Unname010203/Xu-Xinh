import type { ReactNode } from "react";
import {
  type allocateBudget,
  type BudgetFieldGroup,
} from "../../services/budgetPlans.ts";
import { getCategoryGroup } from "../../utils/db.ts";
import { formatVnd } from "../../utils/format.ts";
import {
  BUCKET_COLORS,
  FALLBACK_GROUP_COLOR,
  MANUAL_COLORS,
} from "./budgetHelpers.ts";

export function LimitGroup({
  group,
  plan,
  children,
}: {
  group: BudgetFieldGroup;
  plan: ReturnType<typeof allocateBudget> | null;
  children: ReactNode;
}) {
  const { label, bucketIndexes, categories } = group;
  const colors = plan
    ? bucketIndexes.map((i) => BUCKET_COLORS[i])
    : [MANUAL_COLORS[getCategoryGroup(categories[0])]];
  if (!colors.length) colors.push(FALLBACK_GROUP_COLOR);
  const color = colors[0];
  const buckets = plan ? bucketIndexes.map((i) => plan.buckets[i]) : [];
  const percent = buckets.reduce((sum, b) => sum + b.percent, 0);
  const total = buckets.reduce((sum, b) => sum + b.amount, 0);

  // Hai lọ tích lũy có chung một ô nên viền chuyển giữa hai màu của chúng.
  const frame =
    colors.length > 1
      ? {
          borderColor: "transparent",
          background: `linear-gradient(#fffffff2, #fffffff2) padding-box, linear-gradient(110deg, ${colors.join(", ")}) border-box`,
        }
      : { borderColor: color, backgroundColor: color + "0d" };

  return (
    <div
      role="group"
      aria-label={label}
      className={`@container/fields min-w-0 flex-1 rounded-lg border p-3 sm:p-4 ${plan && categories.length === 1 ? "basis-64" : "basis-full"}`}
      style={frame}
    >
      <div className="text-body-md mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex items-center gap-2 font-semibold">
          <span aria-hidden="true" className="flex shrink-0 -space-x-0.5">
            {colors.map((value) => (
              <span
                key={value}
                className="size-2.5 rounded-full ring-1 ring-white"
                style={{ backgroundColor: value }}
              />
            ))}
          </span>
          <span>
            {label}
            {percent > 0 && ` · ${percent}%`}
          </span>
        </div>
        {percent > 0 && (
          <strong className="font-semibold tabular-nums">
            {total ? formatVnd(total) : "—"}
          </strong>
        )}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-2.5">{children}</div>
    </div>
  );
}
