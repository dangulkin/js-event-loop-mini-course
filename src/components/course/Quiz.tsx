import React, { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCourseStore } from '@/stores/courseStore';
import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface QuizProps {
	id: string;
	question: string;
	options: string[];
	correctIndex: number;
	explanation: string;
	lessonSlug: string;
}

export default function Quiz({ id, question, options, correctIndex, explanation }: QuizProps) {
	const { quizResults, saveQuizResult } = useCourseStore();
	const result = quizResults[id];
	const [selected, setSelected] = useState<number | null>(null);
	const [submitted, setSubmitted] = useState(false);

	// Hydrate state from store if available
	React.useEffect(() => {
		if (result?.answered) {
			setSubmitted(true);
		}
	}, [result]);

	const handleOptionSelect = (index: number) => {
		if (submitted) return;
		setSelected(index);
	};

	const checkAnswer = () => {
		if (selected === null) return;

		const isCorrect = selected === correctIndex;
		saveQuizResult(id, { answered: true, correct: isCorrect });
		setSubmitted(true);
	};

	const isCorrect = result?.correct ?? (submitted && selected === correctIndex);

	return (
		<Card className="w-full mt-0 mb-10 border-l-4 border-l-primary/50 overflow-hidden bg-card not-prose">
			<CardHeader className="bg-muted/30 p-4 px-6 space-y-0 min-h-[60px] flex flex-col justify-center">
				<CardTitle className="text-[14px] flex items-center gap-2">
					<span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest border border-primary/20 shrink-0">Quiz</span>
					<span className="font-bold tracking-tight">Check your understanding</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="pt-6">
				<h3 className="text-lg md:text-xl font-bold mb-6 leading-snug text-foreground">{question}</h3>

				<div className="grid gap-3">
					{options.map((option, index) => {
						const isCorrectOption = submitted && index === correctIndex;
						const isWrongOption = submitted && index === selected && index !== correctIndex;
						const isSelected = selected === index;

						return (
							<button
								key={index}
								onClick={() => handleOptionSelect(index)}
								disabled={submitted}
								className={cn(
									"relative w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group",
									!submitted && "hover:bg-muted/50 hover:border-primary/30 border-border bg-card",
									isSelected && !submitted && "border-primary bg-primary/5 ring-1 ring-primary/20",
									isCorrectOption && "border-green-500 bg-green-50 dark:bg-green-500/10 text-green-900 dark:text-green-300 font-bold",
									isWrongOption && "border-red-500 bg-red-50 dark:bg-red-500/10 text-red-900 dark:text-red-300 font-bold",
									!isSelected && !submitted && "border-border text-foreground/80 hover:text-foreground"
								)}
							>
								<div className="flex items-center gap-3">
									<span className={cn(
										"w-6 h-6 rounded-full flex items-center justify-center text-[11px] border font-mono transition-colors shrink-0",
										isCorrectOption ? "border-green-600 bg-green-600 text-white" :
											isWrongOption ? "border-red-600 bg-red-600 text-white" :
												isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground group-hover:border-primary/50"
									)}>
										{String.fromCharCode(65 + index)}
									</span>
									<span className="text-[15px] leading-tight">{option}</span>
								</div>

								{isCorrectOption && <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />}
								{isWrongOption && <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />}
							</button>
						);
					})}
				</div>
			</CardContent>
			<CardFooter className="flex flex-col items-stretch gap-4 pb-6 px-6 bg-muted/5 border-t border-border/50">
				{!submitted ? (
					<div className="flex justify-end pt-4">
						<Button
							onClick={checkAnswer}
							disabled={selected === null}
							className="w-full md:w-auto font-bold rounded-full px-6"
						>
							Check Answer
						</Button>
					</div>
				) : (
					<AnimatePresence>
						<motion.div
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							className={cn(
								"rounded-xl p-5 text-sm leading-relaxed w-full mt-4",
								isCorrect
									? "bg-green-100/50 dark:bg-green-500/10 text-green-950 dark:text-green-100 border border-green-200 dark:border-green-500/20"
									: "bg-red-100/50 dark:bg-red-500/10 text-red-950 dark:text-red-100 border border-red-200 dark:border-red-500/20"
							)}
						>
							<div className="flex items-center gap-2 mb-2">
								{isCorrect ? <CheckCircle2 className="w-4 h-4 text-green-700 dark:text-green-400" /> : <XCircle className="w-4 h-4 text-red-700 dark:text-red-400" />}
								<span className="font-bold uppercase tracking-wider text-[11px] mb-[1px]">
									{isCorrect ? "Correct!" : "Incorrect Answer"}
								</span>
							</div>
							<p className="opacity-90 italic font-medium">{explanation}</p>
						</motion.div>
					</AnimatePresence>
				)}
			</CardFooter>
		</Card>
	);
}
