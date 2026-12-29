import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { TasteOptions } from "../components/TasteOptions.tsx";
import { TasteQuestionWizard } from "../components/survey/TasteQuestionWizard.tsx";
import { TasteResultView } from "../components/survey/TasteResultView.tsx";
import { Button } from "../components/ui/Button.tsx";
import { SkeletonCard } from "../components/ui/Feedback.tsx";
import { LogoHorizontal } from "../components/ui/Logo.tsx";
import { MascotXu } from "../components/ui/MascotXu.tsx";
import { Body, Display } from "../components/ui/Typography.tsx";
import {
  SURVEY_QUESTIONS,
  getSavedProfile,
  saveTasteSurvey,
  skipTasteSurvey,
  tasteResultFromProfile,
  type TasteAnswers,
  type TasteResult,
} from "../services/tasteService.ts";
import type { SpendingType } from "../utils/db.ts";

export default function TasteSurveyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRedo = searchParams.get("redo") === "1";
  const [answers, setAnswers] = useState<TasteAnswers>({});
  const [result, setResult] = useState<TasteResult | null>(null);
  const [loading, setLoading] = useState(!isRedo);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Wizard theo Stitch: màn Mở đầu -> từng câu một -> kết quả
  const [stage, setStage] = useState<"intro" | "questions">("intro");
  // Giữ lại bước khảo sát và câu trả lời khi mở rồi quay lại từ màn tự chọn.
  const [choosingTaste, setChoosingTaste] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // Đã khảo sát trước đó thì hiển thị thẳng kết quả đã lưu (trừ khi bấm làm lại từ Cài đặt)
  useEffect(() => {
    if (isRedo) return;
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) {
          setResult(tasteResultFromProfile(profile));
        }
      } catch {
        // Chưa đọc được DB thì cứ hiện form khảo sát
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isRedo]);

  const answeredCount = SURVEY_QUESTIONS.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const allAnswered = answeredCount === SURVEY_QUESTIONS.length;
  const currentQuestion = SURVEY_QUESTIONS[stepIndex];
  const currentAnswered =
    currentQuestion !== undefined && answers[currentQuestion.id] !== undefined;
  const isLastStep = stepIndex === SURVEY_QUESTIONS.length - 1;

  function handleNext() {
    if (!currentAnswered || isLastStep) return;
    setStepIndex((prev) => prev + 1);
    window.scrollTo({ top: 0 });
  }

  function handleBack() {
    setStepIndex((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0 });
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tasteResult = await saveTasteSurvey(answers);
      setResult(tasteResult);
      window.scrollTo({ top: 0 });
      // Gỡ ?redo=1 khỏi URL: tải lại trang sau khi làm lại phải hiện kết quả
      // vừa lưu, không quay lại màn hình đầu của luồng làm lại.
      if (isRedo) void navigate("/survey", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSkip() {
    setError(null);
    setChoosingTaste(true);
    window.scrollTo({ top: 0 });
  }

  async function chooseTaste(type: SpendingType) {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await skipTasteSurvey(type);
      // Khác backup: Welcome đã xử lý khoá Gemini trước khi vào khảo sát,
      // nên chọn xong khẩu vị thì vào thẳng app, không mở hộp thoại khoá.
      void navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRedo() {
    setAnswers({});
    setResult(null);
    setError(null);
    setStage("intro");
    setStepIndex(0);
  }

  if (loading) {
    return (
      <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg gap-gutter-md mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center">
        <span role="status" className="sr-only">
          Đang tải...
        </span>
        <SkeletonCard />
        <SkeletonCard />
      </main>
    );
  }

  return (
    <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg mx-auto min-h-screen w-full max-w-4xl">
      <header className="flex justify-center">
        <LogoHorizontal className="mb-gutter-md w-44 sm:w-52" />
      </header>

      {choosingTaste && (
        <section
          aria-labelledby="choose-taste"
          className="gap-gutter-lg mx-auto flex max-w-xl flex-col"
        >
          <div className="gap-gutter-sm flex flex-col items-center text-center">
            <Display id="choose-taste" accent="chi tiêu">
              Chọn khẩu vị
            </Display>
            <Body>
              Chọn mức phù hợp với bạn. Bạn có thể đổi lại trong Cài đặt.
            </Body>
          </div>
          <TasteOptions onChoose={chooseTaste} disabled={submitting} />
          {error && (
            <p
              role="alert"
              className="bg-error-container text-on-error-container text-body-md px-gutter-md py-gutter-sm rounded-lg font-normal"
            >
              {error}
            </p>
          )}
          <Button
            type="button"
            variant="secondary"
            className="self-center"
            iconLeft={ArrowLeft}
            disabled={submitting}
            onClick={() => {
              setChoosingTaste(false);
              setError(null);
            }}
          >
            Quay lại
          </Button>
        </section>
      )}

      {!choosingTaste && !result && stage === "intro" && (
        <section className="gap-gutter-12 animate-fade-in flex flex-col items-center text-center">
          <MascotXu variant="vui" className="size-24" />
          <Display accent="kiểu nào?">Bạn chi tiêu</Display>
          <Body className="text-pretty">
            Trả lời vài câu để Xu Xinh gợi ý phù hợp với bạn
          </Body>
          <div className="mt-gutter-md gap-gutter-sm flex flex-col items-center sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="primary"
              onClick={() => setStage("questions")}
            >
              Bắt đầu khảo sát
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={handleSkip}
              disabled={submitting}
            >
              Bỏ qua
            </Button>
          </div>
          <Body>Bỏ qua khảo sát để tự chọn khẩu vị chi tiêu.</Body>
        </section>
      )}

      {!choosingTaste &&
        (result ? (
          <TasteResultView
            result={result}
            onStartApp={() => navigate("/")}
            onRedo={handleRedo}
          />
        ) : stage === "questions" ? (
          <TasteQuestionWizard
            answers={answers}
            stepIndex={stepIndex}
            answeredCount={answeredCount}
            allAnswered={allAnswered}
            currentAnswered={currentAnswered}
            isLastStep={isLastStep}
            submitting={submitting}
            error={error}
            onSelectAnswer={(questionId, value) =>
              setAnswers((prev) => ({ ...prev, [questionId]: value }))
            }
            onSkip={handleSkip}
            onBack={handleBack}
            onNext={handleNext}
            onSubmit={handleSubmit}
          />
        ) : null)}
    </main>
  );
}
