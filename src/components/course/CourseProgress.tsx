import { useCourseStore } from '@/stores/courseStore';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function CourseProgress({ totalLessons }: { totalLessons: number }) {
	const { completedLessons } = useCourseStore();
	const [count, setCount] = useState(0);

	useEffect(() => {
		setCount(Object.keys(completedLessons).length);
	}, [completedLessons]);

	const percentage = totalLessons > 0 ? Math.round((count / totalLessons) * 100) : 0;

	return (
		<div className='bg-muted/30 rounded-xl p-4 border border-border transition-all duration-300'>
			<div className='flex justify-between items-center mb-2.5'>
				<div className='text-[10px] font-bold text-foreground/70 uppercase tracking-widest'>
					Course Progress
				</div>
				<div className='text-[10px] font-bold text-foreground/70 font-mono'>
					{percentage}%
				</div>
			</div>

			<div className='h-2 w-full bg-muted rounded-full overflow-hidden'>
				<motion.div
					initial={{ width: 0 }}
					animate={{ width: `${percentage}%` }}
					transition={{ duration: 0.8, ease: 'easeOut' }}
					className='h-full bg-blue-600 dark:bg-blue-500'
				/>
			</div>

			<div className='flex justify-between mt-2.5 text-[9px] font-bold uppercase tracking-tighter text-muted-foreground/70'>
				<span>{count} / {totalLessons} Lessons</span>
				<span>{percentage === 100 ? 'Completed!' : 'In Progress'}</span>
			</div>
		</div>
	);
}
