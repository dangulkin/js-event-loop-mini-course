import { useCourseStore } from '@/stores/courseStore';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface Lesson {
	slug: string;
	data: {
		title: string;
		order: number;
		durationMinutes: number;
	};
}

export default function LessonNavigation({
	lessons,
	currentSlug
}: {
	lessons: Lesson[],
	currentSlug: string | undefined
}) {
	const { completedLessons } = useCourseStore();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	return (
		<nav className='flex-1 overflow-y-auto p-4 space-y-2'>
			<div className='text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2'>
				Lessons
			</div>
			{lessons.map((lesson) => {
				const isActive = currentSlug === lesson.slug;
				const isCompleted = mounted && completedLessons[lesson.slug];

				return (
					<a
						key={lesson.slug}
						href={`/lessons/${lesson.slug}`}
						className={cn(
							'flex flex-col gap-0.5 px-3 py-2.5 rounded-lg transition-all text-sm group relative',
							isActive
								? 'bg-secondary text-foreground'
								: 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
						)}
					>
						<div className='flex items-center justify-between gap-2 overflow-hidden'>
							<span className='font-medium truncate'>
								{lesson.data.order}. {lesson.data.title}
							</span>
							{isCompleted && (
								<Check className='w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0' />
							)}
						</div>
						<div className='flex items-center gap-2'>
							<span className='text-[10px] opacity-70'>
								{lesson.data.durationMinutes} min read
							</span>
						</div>
					</a>
				);
			})}
		</nav>
	);
}
