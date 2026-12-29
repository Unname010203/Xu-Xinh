import { describe, expect, it } from "vitest";
import { LESSONS } from "./lessons.ts";
import {
  REFERENCE_PDF_BASE_URL,
  referencesFor,
} from "./lessonReferences.ts";

describe("lessonReferences — tài liệu tham khảo theo bài", () => {
  it("gắn đúng danh mục nguồn cho tám bài học", () => {
    const lists = LESSONS.map((lesson) => referencesFor(lesson.id));
    expect(lists.map((refs) => refs.length)).toEqual([2, 2, 3, 2, 2, 5, 3, 6]);
    for (const refs of lists)
      expect(new Set(refs.map((ref) => ref.name)).size).toBe(refs.length);
    expect(new Set(lists.flat().map((ref) => ref.name)).size).toBe(19);
    expect(
      referencesFor("quan-ly-chi-tieu-bang-vi-dien-tu-va-the").map(
        (ref) => ref.name,
      ),
    ).toEqual(["ví điện tử.pdf", "VIB - Sử dụng thẻ quản lý chi tiêu.pdf"]);
  });

  it("liên kết nguồn sử dụng HTTPS và không trỏ vào máy cục bộ", () => {
    const entries = LESSONS.flatMap((lesson) => referencesFor(lesson.id));
    const urls = new Set(entries.map((ref) => ref.url).filter(Boolean));
    expect(urls.size).toBe(19);
    for (const url of urls) {
      const link = new URL(url!);
      expect(link.protocol).toBe("https:");
      expect(link.hostname).not.toMatch(/localhost|127[.]0[.]0[.]1/);
    }
  });

  it("mỗi PDF đính kèm trỏ tới đúng một asset trên GitHub Releases", () => {
    const entries = LESSONS.flatMap((lesson) => referencesFor(lesson.id));
    const pdfUrls = new Set(entries.map((ref) => ref.pdfUrl));
    expect(pdfUrls.size).toBe(19);
    for (const pdfUrl of pdfUrls) {
      expect(pdfUrl.startsWith(REFERENCE_PDF_BASE_URL)).toBe(true);
      expect(pdfUrl.slice(REFERENCE_PDF_BASE_URL.length)).toMatch(
        /^[a-z0-9-]+\.pdf$/,
      );
    }
  });
});
