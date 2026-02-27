import { useState } from "react";
import { Brain, ChevronRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Types ────────────────────────────────────────────────────────────────────
interface QuizQuestion {
  answerIndex: bigint;
  question: string;
  choices: Array<string>;
}

interface QuizScreenProps {
  title: string;
  questions: QuizQuestion[];
  onComplete: (answers: bigint[], score: bigint) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function QuizScreen({ title, questions, onComplete }: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<bigint[]>([]);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const progress = ((currentIndex) / questions.length) * 100;

  const handleSelectAnswer = (index: number) => {
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, BigInt(selectedAnswer)];
    setAnswers(newAnswers);

    if (isLastQuestion) {
      // Calculate score
      const score = questions.reduce((acc, question, idx) => {
        if (newAnswers[idx] === question.answerIndex) return acc + 1;
        return acc;
      }, 0);
      onComplete(newAnswers, BigInt(score));
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    }
  };

  const choiceLabels = ["A", "B", "C", "D"];

  return (
    <div className="min-h-screen bg-circuit flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border/40">
        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground font-mono truncate">{title}</p>
        </div>
        <div className="text-xs font-mono text-muted-foreground">
          <span className="text-primary font-semibold">{currentIndex + 1}</span>
          <span className="mx-1">/</span>
          <span>{questions.length}</span>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="h-1 bg-border/40 relative overflow-hidden">
        <div
          className="h-full progress-gradient transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
        {/* Moving shimmer */}
        <div
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-all duration-500"
          style={{ left: `${Math.max(0, progress - 33)}%` }}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full">
        {/* Question Card */}
        <div
          key={currentIndex}
          className="w-full glass-strong rounded-2xl p-6 sm:p-8 border border-border/60 mb-6 animate-fade-in-up"
        >
          <div className="flex items-start gap-3 mb-2">
            <div className="w-6 h-6 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-xs font-mono font-bold text-primary">{currentIndex + 1}</span>
            </div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Question</span>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-foreground leading-relaxed">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Answer Choices */}
        <div className="w-full space-y-3 animate-fade-in-up stagger-1">
          {currentQuestion.choices.map((choice, choiceIndex) => {
            const label = choiceLabels[choiceIndex] ?? String(choiceIndex);
            const isSelected = selectedAnswer === choiceIndex;
            return (
              <button
                type="button"
                key={`${currentIndex}-${label}`}
                onClick={() => handleSelectAnswer(choiceIndex)}
                className={`answer-card w-full flex items-center gap-4 px-5 py-4 rounded-xl border text-left group ${
                  isSelected ? "selected" : "glass border-border/50"
                }`}
              >
                {/* Choice label */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-mono font-semibold text-sm transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
                }`}>
                  {label}
                </div>

                {/* Choice text */}
                <span className={`flex-1 text-sm sm:text-base font-medium transition-colors ${
                  isSelected ? "text-foreground" : "text-muted-foreground"
                }`}>
                  {choice}
                </span>

                {/* Checkmark */}
                {isSelected && (
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 animate-fade-in" />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <div className="w-full mt-8 animate-fade-in-up stagger-3">
          <Button
            onClick={handleNext}
            disabled={selectedAnswer === null}
            className="w-full h-12 text-base font-semibold gap-2"
            style={{
              background: selectedAnswer !== null
                ? "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.65 0.2 200))"
                : undefined,
              color: selectedAnswer !== null ? "oklch(0.1 0.02 265)" : undefined,
            }}
          >
            {isLastQuestion ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Submit Quiz
              </>
            ) : (
              <>
                Next Question
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground/50">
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
