import { useEffect } from 'react';
import { useCourseStore } from '@/stores/courseStore';

export default function MarkComplete({ slug }: { slug: string }) {
	const { markLessonComplete } = useCourseStore();

	useEffect(() => {
		markLessonComplete(slug);
	}, [slug, markLessonComplete]);

	return null;
}
