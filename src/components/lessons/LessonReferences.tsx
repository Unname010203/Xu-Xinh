import { Download, ExternalLink, FileText } from "lucide-react";
import { referencesFor } from "../../data/lessonReferences.ts";
import type { Lesson } from "../../services/lessonService.ts";
import { Title } from "../ui/index.ts";

// Tài liệu tham khảo của một bài học: đọc tại nguồn gốc (tab mới) hoặc
// tải PDF đính kèm từ GitHub Releases về máy. Bài chưa có trong danh mục nguồn
// thì hiện tiêu đề nguồn dạng chữ (không còn nút "Mở" trỏ tới liên kết chết).
export function LessonReferences({ lesson }: { lesson: Lesson }) {
  const refs = referencesFor(lesson.id);
  if (!refs.length && !lesson.sourceTitle && !lesson.source) return null;
  return (
    <section
      aria-labelledby="lesson-references-title"
      className="gap-gutter-sm flex flex-col"
    >
      <Title as="h2" size="md" id="lesson-references-title">
        Tài liệu tham khảo
      </Title>
      {refs.map(({ key, title, name, url, pdfUrl }) => (
        <article
          key={key}
          className="border-outline-variant bg-surface-container-lowest gap-gutter-md flex flex-wrap items-center rounded-2xl border p-4"
        >
          <span className="bg-primary-soft text-on-primary-soft grid size-10 shrink-0 place-items-center rounded-xl">
            <FileText aria-hidden="true" size={20} />
          </span>
          <div className="min-w-40 flex-1">
            <h3 className="text-on-surface font-medium wrap-anywhere">
              {title}
            </h3>
            <p className="text-on-surface-variant text-sm wrap-anywhere">
              {url
                ? new URL(url).hostname.replace(/^www\./, "")
                : "Tài liệu PDF đính kèm"}
            </p>
          </div>
          <div className="gap-gutter-sm flex flex-wrap items-center">
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={"Đọc tại nguồn " + title + " (mở tab mới)"}
                className="border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 font-medium focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Đọc tại nguồn <ExternalLink aria-hidden="true" size={16} />
              </a>
            )}
            <a
              href={pdfUrl}
              download={name}
              aria-label={"Tải PDF " + title}
              className="bg-primary-soft text-on-primary-soft hover:underline inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 font-medium focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              Tải PDF <Download aria-hidden="true" size={16} />
            </a>
          </div>
        </article>
      ))}
      {!refs.length && lesson.sourceTitle && (
        <article className="border-outline-variant bg-surface-container-lowest flex flex-wrap items-center gap-3 rounded-2xl border p-4">
          <span className="bg-primary-soft text-on-primary-soft grid size-10 shrink-0 place-items-center rounded-xl">
            <FileText aria-hidden="true" size={20} />
          </span>
          <div className="min-w-40 flex-1">
            <h3 className="text-on-surface font-medium wrap-anywhere">
              {lesson.sourceTitle}
            </h3>
            <p className="text-on-surface-variant text-sm">
              Tài liệu nguồn của bài học
            </p>
          </div>
        </article>
      )}
      {lesson.source && (
        <details className="bg-surface-container-low rounded-xl p-4 text-sm leading-6">
          <summary className="cursor-pointer font-medium">
            Chi tiết nguồn
          </summary>
          <p className="my-2 wrap-anywhere">{lesson.source}</p>
        </details>
      )}
    </section>
  );
}
