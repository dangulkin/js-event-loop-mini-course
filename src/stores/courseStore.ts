import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CourseState {
	completedLessons: Record<string, boolean>;
	quizResults: Record<string, { answered: boolean; correct: boolean }>;
	predictResults: Record<string, { attempts: number; correct: boolean }>;
	sandboxCodeByLesson: Record<string, string>;

	markLessonComplete: (lessonId: string) => void;
	saveQuizResult: (quizId: string, result: { answered: boolean; correct: boolean }) => void;
	savePredictResult: (predictId: string, result: { attempts: number; correct: boolean }) => void;
	saveSandboxCode: (lessonId: string, code: string) => void;
	resetProgress: () => void;
}

export const useCourseStore = create<CourseState>()(
	persist(
		(set) => ({
			completedLessons: {},
			quizResults: {},
			predictResults: {},
			sandboxCodeByLesson: {},

			markLessonComplete: (lessonId) =>
				set((state) => ({
					completedLessons: { ...state.completedLessons, [lessonId]: true },
				})),

			saveQuizResult: (quizId, result) =>
				set((state) => ({
					quizResults: { ...state.quizResults, [quizId]: result },
				})),

			savePredictResult: (predictId, result) =>
				set((state) => ({
					predictResults: { ...state.predictResults, [predictId]: result },
				})),

			saveSandboxCode: (lessonId, code) =>
				set((state) => ({
					sandboxCodeByLesson: {
						...state.sandboxCodeByLesson,
						[lessonId]: code,
					},
				})),

			resetProgress: () => set({
				completedLessons: {},
				quizResults: {},
				predictResults: {},
				sandboxCodeByLesson: {}
			})
		}),
		{
			name: 'js-event-loop-course-storage',
		}
	)
);
