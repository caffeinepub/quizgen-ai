import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { CompletedQuiz, QuizQuestion } from "../backend.d";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  allQuizzes: ["allQuizzes"],
  quiz: (id: string) => ["quiz", id],
  mediaUrls: ["mediaUrls"],
} as const;

// ─── Fetch all completed quizzes ──────────────────────────────────────────────
export function useGetAllQuizzes() {
  const { actor, isFetching } = useActor();
  return useQuery<CompletedQuiz[]>({
    queryKey: QUERY_KEYS.allQuizzes,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllQuizzes();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Fetch single quiz ────────────────────────────────────────────────────────
export function useGetQuiz(id: string) {
  const { actor, isFetching } = useActor();
  return useQuery<CompletedQuiz>({
    queryKey: QUERY_KEYS.quiz(id),
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getQuiz(id);
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

// ─── Save completed quiz ──────────────────────────────────────────────────────
export function useSaveCompletedQuiz() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      title: string;
      questions: QuizQuestion[];
      userAnswers: bigint[];
      score: bigint;
      totalQuestions: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.saveCompletedQuiz(
        params.id,
        params.title,
        params.questions,
        params.userAnswers,
        params.score,
        params.totalQuestions,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allQuizzes });
    },
  });
}

// ─── Delete quiz ──────────────────────────────────────────────────────────────
export function useDeleteQuiz() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      await actor.deleteQuiz(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allQuizzes });
    },
  });
}
