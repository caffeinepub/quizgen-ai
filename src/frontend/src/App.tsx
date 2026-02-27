import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { UploadScreen } from "./components/UploadScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { HistoryScreen } from "./components/HistoryScreen";
import type { CompletedQuiz, QuizQuestion } from "./backend.d";

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen =
  | { name: "upload" }
  | { name: "quiz"; title: string; questions: QuizQuestion[] }
  | { name: "results"; quizId: string; title: string; questions: QuizQuestion[]; userAnswers: bigint[]; score: bigint }
  | { name: "history" }
  | { name: "history-result"; quiz: CompletedQuiz };

// ─── App Component ────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "upload" });

  const renderScreen = () => {
    switch (screen.name) {
      case "upload":
        return (
          <UploadScreen
            onQuizGenerated={({ title, questions }) =>
              setScreen({ name: "quiz", title, questions })
            }
            onHistoryClick={() => setScreen({ name: "history" })}
          />
        );

      case "quiz":
        return (
          <QuizScreen
            title={screen.title}
            questions={screen.questions}
            onComplete={(answers, score) =>
              setScreen({
                name: "results",
                quizId: crypto.randomUUID(),
                title: screen.title,
                questions: screen.questions,
                userAnswers: answers,
                score,
              })
            }
          />
        );

      case "results":
        return (
          <ResultsScreen
            quizId={screen.quizId}
            title={screen.title}
            questions={screen.questions}
            userAnswers={screen.userAnswers}
            score={screen.score}
            onNewQuiz={() => setScreen({ name: "upload" })}
            onViewHistory={() => setScreen({ name: "history" })}
          />
        );

      case "history":
        return (
          <HistoryScreen
            onBack={() => setScreen({ name: "upload" })}
            onViewQuiz={(quiz) => setScreen({ name: "history-result", quiz })}
          />
        );

      case "history-result":
        return (
          <ResultsScreen
            quizId={screen.quiz.id}
            title={screen.quiz.title}
            questions={screen.quiz.questions}
            userAnswers={screen.quiz.userAnswers}
            score={screen.quiz.score}
            onNewQuiz={() => setScreen({ name: "upload" })}
            onViewHistory={() => setScreen({ name: "history" })}
          />
        );
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "oklch(0.16 0.025 265 / 0.95)",
            border: "1px solid oklch(0.28 0.04 265)",
            color: "oklch(0.92 0.02 200)",
            backdropFilter: "blur(16px)",
          },
        }}
      />
      {renderScreen()}
    </>
  );
}
