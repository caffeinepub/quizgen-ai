import { useEffect, useRef } from "react";
import { Brain, RotateCcw, History, CheckCircle2, XCircle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { useSaveCompletedQuiz } from "../hooks/useQueries";

// ─── Types ────────────────────────────────────────────────────────────────────
interface QuizQuestion {
  answerIndex: bigint;
  question: string;
  choices: Array<string>;
}

interface ResultsScreenProps {
  quizId: string;
  title: string;
  questions: QuizQuestion[];
  userAnswers: bigint[];
  score: bigint;
  onNewQuiz: () => void;
  onViewHistory: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getScoreColor(pct: number): string {
  if (pct >= 70) return "oklch(0.72 0.2 150)";
  if (pct >= 50) return "oklch(0.78 0.18 70)";
  return "oklch(0.62 0.22 25)";
}

function getScoreLabel(pct: number): string {
  if (pct >= 90) return "Outstanding!";
  if (pct >= 70) return "Well Done!";
  if (pct >= 50) return "Not Bad!";
  if (pct >= 30) return "Keep Practicing!";
  return "Try Again!";
}

// ─── Component ────────────────────────────────────────────────────────────────
export function ResultsScreen({
  quizId,
  title,
  questions,
  userAnswers,
  score,
  onNewQuiz,
  onViewHistory,
}: ResultsScreenProps) {
  const saveQuiz = useSaveCompletedQuiz();
  const scoreNum = Number(score);
  const total = questions.length;
  const pct = total > 0 ? Math.round((scoreNum / total) * 100) : 0;
  const scoreColor = getScoreColor(pct);
  const scoreLabel = getScoreLabel(pct);

  // Auto-save the quiz result once on mount using a ref guard
  const hasSaved = useRef(false);
  useEffect(() => {
    if (hasSaved.current) return;
    hasSaved.current = true;
    saveQuiz
      .mutateAsync({
        id: quizId,
        title,
        questions,
        userAnswers,
        score,
        totalQuestions: BigInt(total),
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Save failed";
        toast.error(`Could not save quiz result: ${message}`);
      });
  }, [quizId, title, questions, userAnswers, score, total, saveQuiz]);

  const choiceLabels = ["A", "B", "C", "D"];

  return (
    <div className="min-h-screen bg-circuit flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border/40">
        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground font-mono truncate">Results · {title}</p>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <main className="flex flex-col items-center px-4 py-8 max-w-2xl mx-auto w-full gap-8">
          {/* Score Card */}
          <div className="w-full glass-strong rounded-2xl p-8 border border-border/60 text-center animate-fade-in-up relative overflow-hidden">
            {/* Background glow */}
            <div
              className="absolute inset-0 opacity-5 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${scoreColor}, transparent 70%)`,
              }}
            />

            <div className="relative">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Trophy className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-mono text-muted-foreground uppercase tracking-wider">
                  Quiz Complete
                </span>
              </div>

              <h2 className="text-5xl sm:text-6xl font-bold font-mono mb-1" style={{ color: scoreColor }}>
                {scoreNum}
                <span className="text-2xl text-muted-foreground mx-2">/</span>
                {total}
              </h2>

              <p className="text-2xl font-bold mb-3" style={{ color: scoreColor }}>
                {pct}%
              </p>

              <p className="text-lg font-semibold text-foreground">{scoreLabel}</p>

              {/* Score bar */}
              <div className="mt-4 h-2 bg-border/40 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${scoreColor}, ${scoreColor}aa)`,
                    boxShadow: `0 0 12px ${scoreColor}55`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full grid grid-cols-2 gap-3 animate-fade-in-up stagger-1">
            <Button
              onClick={onNewQuiz}
              className="h-11 gap-2 font-semibold"
              style={{
                background: "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.65 0.2 200))",
                color: "oklch(0.1 0.02 265)",
              }}
            >
              <RotateCcw className="w-4 h-4" />
              New Quiz
            </Button>
            <Button
              variant="outline"
              onClick={onViewHistory}
              className="h-11 gap-2 font-semibold border-border/60 hover:border-primary/40 hover:bg-secondary"
            >
              <History className="w-4 h-4" />
              View History
            </Button>
          </div>

          {/* Question Review */}
          <div className="w-full space-y-4 animate-fade-in-up stagger-2">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-border/40" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider px-3">
                Answer Review
              </span>
              <div className="h-px flex-1 bg-border/40" />
            </div>

            {questions.map((question, qIdx) => {
              const userAnswer = userAnswers[qIdx];
              const correctIndex = question.answerIndex;
              const isCorrect = userAnswer === correctIndex;
              const label = `Q${qIdx + 1}`;

              return (
                <div
                  key={label}
                  className="glass rounded-xl border border-border/50 p-5 space-y-3"
                >
                  {/* Question header */}
                  <div className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isCorrect ? "bg-success/20" : "bg-destructive/20"
                    }`}>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-success" />
                      ) : (
                        <XCircle className="w-4 h-4 text-destructive" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-mono text-muted-foreground mb-1">{label}</p>
                      <p className="text-sm font-medium text-foreground leading-relaxed">
                        {question.question}
                      </p>
                    </div>
                  </div>

                  {/* Choices */}
                  <div className="space-y-2 pl-9">
                    {question.choices.map((choice, cIdx) => {
                      const isCorrectChoice = BigInt(cIdx) === correctIndex;
                      const isUserChoice = BigInt(cIdx) === userAnswer;
                      const choiceLabel = choiceLabels[cIdx] ?? String(cIdx);

                      let variantClass = "border-border/30 text-muted-foreground/60";
                      if (isCorrectChoice) {
                        variantClass = "correct border-success/60 bg-success/8 text-foreground";
                      } else if (isUserChoice && !isCorrect) {
                        variantClass = "wrong border-destructive/60 bg-destructive/8 text-foreground";
                      }

                      return (
                        <div
                          key={`review-${label}-${choiceLabel}`}
                          className={`answer-card flex items-center gap-3 px-3 py-2 rounded-lg border text-sm ${variantClass}`}
                        >
                          <span className="w-5 h-5 rounded flex items-center justify-center font-mono text-xs font-semibold shrink-0 bg-background/20">
                            {choiceLabel}
                          </span>
                          <span className="flex-1">{choice}</span>
                          {isCorrectChoice && (
                            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          )}
                          {isUserChoice && !isCorrect && (
                            <XCircle className="w-4 h-4 text-destructive shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </ScrollArea>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground/50 border-t border-border/20">
        © 2026. Built with{" "}
        <span className="text-destructive/70">♥</span>{" "}
        using{" "}
        <a href="https://caffeine.ai" className="hover:text-primary transition-colors underline underline-offset-2">
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
