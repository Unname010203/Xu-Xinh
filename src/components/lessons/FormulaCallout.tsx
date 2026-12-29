import { formatMathSubscripts } from "./formulaHelpers.tsx";

const SOURCE_LINE_PATTERN = /^\(?\s*Nguồn:/i;
const TRAILING_SOURCE_PATTERN = /\s*\((Nguồn:[^)]+)\)\.?\s*$/i;
const TRAILING_BADGE_PATTERN = /\s{2,}\[([^\]]+)\]\s*$/;
const LEADING_LABEL_PATTERN = /^([^=:]+?):\s{2,}(.+)$/;

interface ParsedFormulaLine {
  label?: string;
  expression: string;
  badge?: string;
}

function parseFormulaLine(line: string): ParsedFormulaLine {
  let remaining = line.trim();
  let badge: string | undefined;

  const badgeMatch = remaining.match(TRAILING_BADGE_PATTERN);
  if (badgeMatch) {
    badge = badgeMatch[1].trim();
    remaining = remaining.slice(0, badgeMatch.index).trim();
  }

  let label: string | undefined;
  const labelMatch = remaining.match(LEADING_LABEL_PATTERN);
  if (labelMatch) {
    label = labelMatch[1].trim();
    remaining = labelMatch[2].trim();
  }

  return { label, expression: remaining, badge };
}

/**
 * Hiển thị khối công thức/chú thích trong bài học theo style Xu Xinh:
 * - Tự chuyển `S_knowledge`, `S_100`, `QF10_2`, `R_phục hồi` sang `<sub>`.
 * - Đóng khung từng dòng công thức trên nền sáng dễ đọc.
 * - Tách nhãn `[Thang 1 – 21]` thành pill và dòng `Nguồn:` xuống footer.
 */
export function FormulaCallout({ text }: { text: string }) {
  const rawLines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  let title: string | null = null;
  const sources: string[] = [];
  const bodyItems: Array<
    | { kind: "formula"; data: ParsedFormulaLine }
    | { kind: "bullet"; text: string }
    | { kind: "note"; text: string }
  > = [];

  for (const rawLine of rawLines) {
    let line = rawLine;

    if (SOURCE_LINE_PATTERN.test(line)) {
      sources.push(line.replace(/^\(|\)\.?$/g, "").trim());
      continue;
    }

    const trailingSource = line.match(TRAILING_SOURCE_PATTERN);
    if (trailingSource) {
      sources.push(trailingSource[1].trim());
      line = line.slice(0, trailingSource.index).trim();
    }

    if (
      title === null &&
      bodyItems.length === 0 &&
      line.startsWith("Công thức") &&
      !line.includes("=")
    ) {
      const titleSource = line.match(TRAILING_SOURCE_PATTERN);
      if (titleSource) {
        sources.push(titleSource[1].trim());
        title = line.slice(0, titleSource.index).trim();
      } else {
        title = line;
      }
      continue;
    }

    if (line.startsWith("•")) {
      bodyItems.push({ kind: "bullet", text: line.slice(1).trim() });
      continue;
    }

    if (line.startsWith("Trong đó:")) {
      bodyItems.push({ kind: "note", text: line });
      continue;
    }

    if (line.includes("=")) {
      bodyItems.push({ kind: "formula", data: parseFormulaLine(line) });
      continue;
    }

    bodyItems.push({ kind: "note", text: line });
  }

  return (
    <aside className="bg-primary-soft/80 border-primary/15 gap-gutter-sm flex flex-col rounded-2xl border p-4 sm:p-5">
      {title && (
        <p className="text-label-lg text-on-primary-soft font-semibold">
          {title}
        </p>
      )}

      <div className="gap-gutter-xs flex flex-col">
        {bodyItems.map((item, idx) => {
          if (item.kind === "formula") {
            const { label, expression, badge } = item.data;
            return (
              <div
                key={idx}
                className="bg-surface-container-lowest border-primary/10 shadow-elevation-1 flex flex-col gap-1.5 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  {label && (
                    <span className="text-label-md text-on-surface-variant font-medium">
                      {formatMathSubscripts(label)}
                    </span>
                  )}
                  <p className="text-body-md text-on-surface font-medium wrap-anywhere tabular-nums">
                    {formatMathSubscripts(expression)}
                  </p>
                </div>
                {badge && (
                  <span className="bg-primary-soft text-on-primary-soft text-label-md shrink-0 self-start rounded-full px-2.5 py-1 font-medium whitespace-nowrap sm:self-center">
                    {badge}
                  </span>
                )}
              </div>
            );
          }

          if (item.kind === "bullet") {
            return (
              <p
                key={idx}
                className="text-body-md text-on-surface flex gap-2.5 leading-relaxed"
              >
                <span className="text-primary shrink-0" aria-hidden="true">
                  •
                </span>
                <span>{formatMathSubscripts(item.text)}</span>
              </p>
            );
          }

          return (
            <p
              key={idx}
              className="text-body-md text-on-primary-soft/90 leading-relaxed"
            >
              {formatMathSubscripts(item.text)}
            </p>
          );
        })}
      </div>

      {sources.length > 0 && (
        <div className="border-primary/15 text-label-md text-on-primary-soft/75 border-t pt-2.5">
          {sources.join(" · ")}
        </div>
      )}
    </aside>
  );
}
