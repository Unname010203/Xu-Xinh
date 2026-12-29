import { describe, expect, it } from "vitest";
import { priorityLessonForTaste } from "../services/lessonService.ts";
import { CATEGORIES, type Category } from "../utils/db.ts";
import { LESSONS } from "./lessons.ts";
import { LESSON_COUNT } from "./lessonCount.ts";

const TASTE_TYPES = ["saving", "balanced", "relaxed"] as const;

describe("LESSONS — dữ liệu bài học", () => {
  it("có ít nhất một bài học", () => {
    expect(LESSONS.length).toBeGreaterThan(0);
    // Hằng số cho thẻ tiến độ trên sidebar phải khớp số bài thật.
    expect(LESSON_COUNT).toBe(LESSONS.length);
  });

  it("id không trùng nhau", () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: tiêu đề và tóm tắt không rỗng",
    ({ lesson }) => {
      expect(lesson.title.trim()).not.toBe("");
      expect(lesson.summary.trim()).not.toBe("");
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: có ít nhất một mục với tiêu đề và nội dung không rỗng",
    ({ lesson }) => {
      expect(lesson.sections.length).toBeGreaterThanOrEqual(1);
      for (const section of lesson.sections) {
        expect(section.heading.trim()).not.toBe("");
        // Mục kiểm tra chỉ có quiz tương tác (không còn khối chữ viết cứng).
        expect(
          section.body.trim() !== "" || (section.quiz?.length ?? 0) > 0,
        ).toBe(true);
      }
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: số phút đọc dương",
    ({ lesson }) => {
      expect(lesson.minutes).toBeGreaterThan(0);
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: tasteTags chỉ thuộc 3 kiểu khẩu vị",
    ({ lesson }) => {
      for (const tag of lesson.tasteTags) {
        expect(TASTE_TYPES).toContain(tag);
      }
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: categoryTags chỉ thuộc CATEGORIES",
    ({ lesson }) => {
      const knownCategories = new Set<string>(CATEGORIES);
      for (const tag of lesson.categoryTags) {
        expect(knownCategories.has(tag as Category)).toBe(true);
      }
    },
  );

  // Lỗi 09: bài ưu tiên của từng khẩu vị phải là bài thật trong LESSONS, nếu
  // không các mục "Bài học ưu tiên" trên trang khảo sát hiển thị tên khác nhau.
  it.each(TASTE_TYPES)("có bài ưu tiên tồn tại cho khẩu vị %s", (tasteType) => {
    expect(priorityLessonForTaste(LESSONS, tasteType)).not.toBeNull();
  });
});
