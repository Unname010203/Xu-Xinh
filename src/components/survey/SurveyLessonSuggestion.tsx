import { Link } from "react-router";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import type { LessonRecommendation } from "../../services/lessonService.ts";
import { LessonAiStatus } from "../LessonAiStatus.tsx";

export interface SurveyLessonSuggestionProps {
  fallbackTitle: string;
  featured?: LessonRecommendation;
  pending: boolean;
  failed: boolean;
  retry: () => void;
}

export default function SurveyLessonSuggestion({
  fallbackTitle,
  featured,
  pending,
  failed,
  retry,
}: SurveyLessonSuggestionProps) {
  if (!featured && !fallbackTitle) return null;
  const Icon = featured?.ai ? Sparkles : BookOpen;
  return (
    <section
      aria-label="Bài học ưu tiên"
      className="bg-primary-soft text-on-primary-soft gap-gutter-sm p-gutter-md flex flex-col rounded-xl wrap-anywhere"
    >
      <div className="text-label-lg flex items-center gap-2 font-medium">
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        {featured?.ai ? "Gemini gợi ý cho bạn" : "Bài học ưu tiên"}
      </div>
      <h3 className="text-title-lg text-on-surface font-medium">
        {featured?.lesson.title ?? fallbackTitle}
      </h3>
      {featured?.ai && (
        <p className="text-body-md text-on-surface">{featured.ai.reason}</p>
      )}
      <LessonAiStatus pending={pending} failed={failed} retry={retry} />
      {featured && (
        <Link
          to={"/lessons?bai=" + encodeURIComponent(featured.lesson.id)}
          className="text-label-lg inline-flex min-h-10 items-center gap-2 self-start font-medium underline underline-offset-4"
        >
          Xem bài học <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </section>
  );
}
