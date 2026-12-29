import type { ReactNode } from "react";

const SUBSCRIPT_PATTERN =
  /\b([A-Za-z][A-Za-z0-9]*)_(phục hồi|[A-Za-z0-9\u00C0-\u1EF9]+)\b/g;

const FORMULA_DETECT_PATTERN = /Công thức|Overall Score|S_knowledge|Aₖ =/;

/** Chuyển ký hiệu dạng `S_knowledge`, `S_100`, `QF10_2`, `R_phục hồi` sang thẻ `<sub>`. */
export function formatMathSubscripts(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  SUBSCRIPT_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = SUBSCRIPT_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const [, base, sub] = match;
    parts.push(
      <span key={key++} className="whitespace-nowrap">
        {base}
        <sub className="text-[0.72em] leading-none font-medium">{sub}</sub>
      </span>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : [text];
}

export function isFormulaCallout(text: string): boolean {
  return FORMULA_DETECT_PATTERN.test(text) && text.includes("=");
}
