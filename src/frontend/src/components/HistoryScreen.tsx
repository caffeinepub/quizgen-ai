import { Brain, ArrowLeft, Trash2, Trophy, Calendar, ChevronRight, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useGetAllQuizzes, useDeleteQuiz } from "../hooks/useQueries";
import type { CompletedQuiz } from "../backend.d";

// ─── Types ────────────────────────────────────────────────────────────────────
interface HistoryScreenProps {
  onBack: () => void;
  onViewQuiz: (quiz: CompletedQuiz) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getScoreStyle(score: bigint, total: bigint): { color: string; bg: string } {
  const pct = total > 0n ? (Number(score) / Number(total)) * 100 : 0;
  if (pct >= 70) return { color: "oklch(0.72 0.2 150)", bg: "oklch(0.72 0.2 150 / 0.12)" };
  if (pct >= 50) return { color: "oklch(0.78 0.18 70)", bg: "oklch(0.78 0.18 70 / 0.12)" };
  return { color: "oklch(0.62 0.22 25)", bg: "oklch(0.62 0.22 25 / 0.12)" };
}

// ─── Component ────────────────────────────────────────────────────────────────
export function HistoryScreen({ onBack, onViewQuiz }: HistoryScreenProps) {
  const { data: quizzes, isLoading, error } = useGetAllQuizzes();
  const deleteQuiz = useDeleteQuiz();

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteQuiz.mutateAsync(id);
      toast.success("Quiz deleted");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Delete failed";
      toast.error(`Could not delete quiz: ${message}`);
    }
  };

  // Sort newest first
  const sortedQuizzes = quizzes
    ? [...quizzes].sort((a, b) => Number(b.createdAt - a.createdAt))
    : [];

  return (
    <div className="min-h-screen bg-circuit flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border/40">
        <button
          type="button"
          onClick={onBack}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
            <Brain className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">Quiz History</h1>
            <p className="text-xs text-muted-foreground font-mono">
              {sortedQuizzes.length} {sortedQuizzes.length === 1 ? "quiz" : "quizzes"}
            </p>
          </div>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <main className="px-4 py-6 max-w-2xl mx-auto w-full">
          {isLoading ? (
            <div className="space-y-3 animate-fade-in">
              {[1, 2, 3].map((n) => (
                <div key={n} className="glass rounded-xl border border-border/50 p-5">
                  <Skeleton className="h-4 w-3/4 mb-3 bg-secondary" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-7 w-14 rounded-full bg-secondary" />
                    <Skeleton className="h-3 w-24 bg-secondary" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4 animate-fade-in">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <Brain className="w-6 h-6 text-destructive" />
              </div>
              <p className="text-sm text-muted-foreground">Failed to load quiz history</p>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          ) : sortedQuizzes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-5 animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-base font-medium text-foreground mb-1">No quizzes yet</p>
                <p className="text-sm text-muted-foreground">
                  Generate your first quiz by uploading some media
                </p>
              </div>
              <Button
                size="sm"
                onClick={onBack}
                style={{
                  background: "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.65 0.2 200))",
                  color: "oklch(0.1 0.02 265)",
                }}
              >
                Create Quiz
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedQuizzes.map((quiz, index) => {
                const { color, bg } = getScoreStyle(quiz.score, quiz.totalQuestions);
                const pct =
                  quiz.totalQuestions > 0n
                    ? Math.round((Number(quiz.score) / Number(quiz.totalQuestions)) * 100)
                    : 0;
                const listLabel = `quiz-${quiz.id}`;

                return (
                  <button
                    type="button"
                    key={listLabel}
                    onClick={() => onViewQuiz(quiz)}
                    className="w-full glass rounded-xl border border-border/50 p-5 flex items-center gap-4 text-left hover:border-primary/30 hover:bg-secondary/30 transition-all group animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                    aria-label={`View quiz: ${quiz.title}`}
                  >
                    {/* Score badge */}
                    <div
                      className="shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center gap-0.5 border"
                      style={{ background: bg, borderColor: `${color}40` }}
                    >
                      <span className="text-lg font-bold font-mono leading-none" style={{ color }}>
                        {pct}
                      </span>
                      <span className="text-xs font-mono" style={{ color: `${color}bb` }}>%</span>
                    </div>

                    {/* Quiz info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-foreground truncate mb-1.5">
                        {quiz.title}
                      </h3>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div
                          className="flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full border"
                          style={{ color, background: bg, borderColor: `${color}40` }}
                        >
                          <Trophy className="w-3 h-3" />
                          {Number(quiz.score)}/{Number(quiz.totalQuestions)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(quiz.createdAt)}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleDelete(quiz.id, e)}
                        disabled={deleteQuiz.isPending}
                        className="w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                        aria-label={`Delete quiz: ${quiz.title}`}
                      >
                        {deleteQuiz.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary/60 transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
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
