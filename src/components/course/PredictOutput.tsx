import { useState, useMemo } from 'react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCourseStore } from '@/stores/courseStore';
import { cn } from '@/lib/utils';
import { Terminal, HelpCircle, Eye, Check, AlertCircle, ChevronRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PredictOutputProps {
	id: string;
	lessonSlug: string;
	prompt?: string;
	code: string;
	expectedOutput: string[];
	hint?: string;
	explanation: string;
}

export default function PredictOutput({ id, prompt, code, expectedOutput, hint, explanation }: PredictOutputProps) {
	const { predictResults, savePredictResult } = useCourseStore();
	const result = predictResults[id];

	const [input, setInput] = useState('');
	const [showHint, setShowHint] = useState(false);
	const [showExplanation, setShowExplanation] = useState(false);
	const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');

	// Shuffle pills once
	const shuffledPills = useMemo(() => {
		return Array.from(new Set(expectedOutput)).sort(() => Math.random() - 0.5);
	}, [expectedOutput]);

	const handleSubmit = () => {
		const lines = input.trim().split('\n').map(l => l.trim().replace(/^['"]|['"]$/g, ''));
		const expected = expectedOutput.map(l => l.trim().replace(/^['"]|['"]$/g, ''));

		const isCorrect = JSON.stringify(lines) === JSON.stringify(expected);

		setFeedback(isCorrect ? 'correct' : 'incorrect');
		const prevAttempts = result?.attempts || 0;

		savePredictResult(id, {
			attempts: prevAttempts + 1,
			correct: isCorrect || (result?.correct ?? false)
		});

		if (isCorrect) {
			setShowExplanation(true);
		}
	};

	const handleRetry = () => {
		setInput('');
		setFeedback('idle');
		setShowExplanation(false);
		savePredictResult(id, {
			attempts: result?.attempts || 0,
			correct: false
		});
	};

	const isSolved = result?.correct || feedback === 'correct';

	return (
		<Card className="w-full mt-0 mb-10 overflow-hidden border border-border bg-card transition-colors duration-300 not-prose">
			<CardHeader className="border-b border-border bg-muted/20 p-4 px-6 space-y-0 flex flex-col justify-center min-h-[70px]">
				<div className="flex items-center justify-between gap-4">
					<div className="flex items-center gap-2">
						<div className="p-1.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
							<Terminal className="size-3.5" />
						</div>
						<CardTitle className="text-md font-bold tracking-tight leading-tight">Predict the Output</CardTitle>
					</div>
					{isSolved && (
						<div className="flex items-center gap-2">
							<div className="flex items-center gap-1.5 bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-green-200 dark:border-green-500/30 shrink-0">
								<Check className="size-3" /> Solved
							</div>
							<Button
								variant="ghost"
								size="icon"
								onClick={handleRetry}
								className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
								title="Retry Challenge"
							>
								<RotateCcw className="size-3.5" />
							</Button>
						</div>
					)}
				</div>
				{prompt && <CardDescription className="text-muted-foreground mt-1.5 text-[11px] leading-tight line-clamp-1">{prompt}</CardDescription>}
			</CardHeader>

			<div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
				{/* Code Column */}
				<div className="p-0 bg-slate-950 dark:bg-black font-mono text-[13px] overflow-hidden">
					<div className="bg-white/5 dark:bg-white/5 px-4 py-2 border-b border-white/10 text-[10px] uppercase tracking-widest text-slate-400 font-bold flex items-center gap-2">
						<ChevronRight className="w-3 h-3" />
						Source Code
					</div>
					<pre className="p-6 text-slate-300 leading-relaxed overflow-x-auto min-h-[160px]">
						<code>{code}</code>
					</pre>
				</div>

				{/* Interaction Column */}
				<div className="flex flex-col bg-card">
					<div className="flex-1 p-6 space-y-4">
						<div className="flex items-center justify-between">
							<label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Your Prediction</label>
							<span className="text-[10px] text-muted-foreground/60 font-mono italic">one line per log</span>
						</div>
						<textarea
							value={input}
							onChange={(e) => {
								setInput(e.target.value);
								if (feedback !== 'idle') setFeedback('idle');
							}}
							placeholder="Type expected console logs here..."
							disabled={isSolved}
							className={cn(
								"w-full h-40 bg-muted/30 border rounded-lg p-4 font-mono text-[13px] focus:outline-none focus:ring-2 transition-all resize-none placeholder:text-muted-foreground/40 text-foreground",
								feedback === 'incorrect' ? "border-red-500/50 focus:ring-red-500/10" :
									feedback === 'correct' ? "border-green-500/50 focus:ring-green-500/10" :
										"border-border focus:ring-blue-500/10 focus:border-blue-500/50",
								isSolved && "opacity-70 grayscale-[0.5]"
							)}
						/>

						{/* Pills for easy input */}
						{!isSolved && (
							<div className="pt-2 flex flex-wrap gap-2">
								{shuffledPills.map((val, idx) => (
									<button
										key={idx}
										onClick={() => {
											const trimmedVal = val.trim().replace(/^['"]|['"]$/g, '');
											const currentInput = input.trim();
											if (currentInput === '') {
												setInput(trimmedVal + '\n');
											} else {
												setInput(currentInput + '\n' + trimmedVal + '\n');
											}
											if (feedback !== 'idle') setFeedback('idle');
										}}
										className="px-3 py-1 text-[11px] font-mono font-bold bg-muted/50 hover:bg-muted border border-border rounded-full hover:border-primary/50 hover:text-primary transition-all duration-200"
									>
										{val}
									</button>
								))}
								<button
									onClick={() => {
										setInput('');
										setFeedback('idle');
									}}
									className="px-3 py-1 text-[9px] uppercase tracking-wider font-bold text-red-600/60 hover:text-red-600 bg-red-500/5 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-full transition-all"
								>
									Clear
								</button>
							</div>
						)}
					</div>

					<div className="p-4 bg-muted/10 border-t border-border flex items-center justify-between gap-4">
						<div className="flex gap-1">
							{hint && !isSolved && (
								<Button variant="ghost" size="sm" onClick={() => setShowHint(!showHint)} className="text-muted-foreground hover:text-foreground h-8 px-2 text-xs">
									<HelpCircle className="w-3.5 h-3.5 mr-1.5" />
									{showHint ? "Hide Hint" : "Hint"}
								</Button>
							)}
							<Button variant="ghost" size="sm" onClick={() => setShowExplanation(!showExplanation)} disabled={!isSolved} className="text-muted-foreground hover:text-foreground h-8 px-2 text-xs">
								<Eye className="w-3.5 h-3.5 mr-1.5" />
								Explanation
							</Button>
						</div>

						<Button
							onClick={handleSubmit}
							disabled={isSolved}
							size="sm"
							className={cn(
								"font-bold transition-all px-6 h-8 rounded-full text-xs",
								isSolved ? "bg-green-600 hover:bg-green-600 opacity-80" : "bg-blue-600 hover:bg-blue-500"
							)}
						>
							{isSolved ? "Completed" : "Submit"}
						</Button>
					</div>
				</div>
			</div>

			<AnimatePresence>
				{(showHint || showExplanation || feedback === 'incorrect') && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: 'auto', opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						className="border-t border-border bg-muted/5 backdrop-blur-sm"
					>
						<div className="p-4 md:p-6 text-sm">
							{feedback === 'incorrect' && !showExplanation && (
								<div className="flex items-center gap-2 text-red-800 dark:text-red-400 mb-4 bg-red-100 dark:bg-red-950/20 p-3 rounded-lg border border-red-200 dark:border-red-900/30">
									<AlertCircle className="w-4 h-4" />
									<span className="font-semibold text-[13px]">Incorrect output. Hint: Check the sequence.</span>
								</div>
							)}
							{showHint && !isSolved && (
								<motion.div
									initial={{ y: -10 }} animate={{ y: 0 }}
									className="text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/20 p-4 rounded-lg border border-amber-200 dark:border-amber-900/30"
								>
									<strong className="text-amber-950 dark:text-amber-100 block mb-1 text-xs uppercase tracking-wider italic">Hint:</strong>
									<span className="leading-relaxed italic">{hint}</span>
								</motion.div>
							)}
							{showExplanation && (
								<motion.div
									initial={{ y: -10 }} animate={{ y: 0 }}
									className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-lg border border-blue-200 dark:border-blue-900/30 space-y-4"
								>
									<div className="flex items-center gap-2">
										<Check className="w-4 h-4 text-green-600 dark:text-green-400" />
										<strong className="text-blue-950 dark:text-blue-100 block uppercase tracking-widest text-[11px]">Explanation</strong>
									</div>
									<p className="leading-relaxed text-blue-900 dark:text-blue-100/80 italic">{explanation}</p>
									<div className="mt-4">
										<div className="flex items-center justify-between mb-3">
											<span className="text-[10px] font-bold text-blue-900/40 dark:text-blue-100/30 uppercase tracking-[0.2em]">Expected Console Output</span>
											<Terminal className="size-3 text-blue-600/30 dark:text-blue-400/20" />
										</div>
										<div className="bg-slate-950 dark:bg-stone-950 rounded-xl p-5 border border-white/5 relative overflow-hidden group">
											<div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50" />
											<pre className="font-mono text-emerald-400 dark:text-emerald-400 text-[13px] leading-relaxed relative z-10 m-0 p-0 border-none bg-transparent outline-none selection:bg-emerald-500/30">{expectedOutput.join('\n')}</pre>
											{/* Subtle grid pattern for terminal feel */}
											<div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(16,185,129,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
										</div>
									</div>
								</motion.div>
							)}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</Card>
	);
}
