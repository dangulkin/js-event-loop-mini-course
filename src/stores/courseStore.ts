
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface QuizResult {
  answered: boolean;
  correct: boolean;
}

interface CourseState {
  completedLessons: Record<string, boolean>;
  quizResults: Record<string, Record<string, QuizResult>>;
  predictOutputAttempts: Record<string, Record<string, { attempts: number; solved: boolean }>>;
  sandboxCodeByLesson: Record<string, string>;
  
  // Actions
  completeLesson: (slug: string) => void;
  setQuizResult: (lessonSlug: string, questionId: string, result: QuizResult) => void;
  recordPredictAttempt: (lessonSlug: string, taskId: string, correct: boolean) => void;
  saveSandboxCode: (lessonSlug: string, code: string) => void;
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set) => ({
      completedLessons: {},
      quizResults: {},
      predictOutputAttempts: {},
      sandboxCodeByLesson: {},

      completeLesson: (slug) => 
        set((state) => ({
          completedLessons: { ...state.completedLessons, [slug]: true }
        })),

      setQuizResult: (lessonSlug, questionId, result) =>
        set((state) => {
          const lessonQuizzes = state.quizResults[lessonSlug] || {};
          return {
            quizResults: {
              ...state.quizResults,
              [lessonSlug]: { ...lessonQuizzes, [questionId]: result }
            }
          };
        }),

      recordPredictAttempt: (lessonSlug, taskId, correct) =>
        set((state) => {
          const lessonTasks = state.predictOutputAttempts[lessonSlug] || {};
          const current = lessonTasks[taskId] || { attempts: 0, solved: false };
          return {
            predictOutputAttempts: {
              ...state.predictOutputAttempts,
              [lessonSlug]: {
                ...lessonTasks,
                [taskId]: {
                  attempts: current.attempts + 1,
                  solved: current.solved || correct
                }
              }
            }
          };
        }),

      saveSandboxCode: (lessonSlug, code) =>
        set((state) => ({
          sandboxCodeByLesson: { ...state.sandboxCodeByLesson, [lessonSlug]: code }
        })),
    }),
    {
      name: 'event-loop-course-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
