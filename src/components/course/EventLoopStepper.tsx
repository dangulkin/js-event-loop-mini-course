import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SCENARIOS } from '@/data/taskBank';
import { ArrowRight, RotateCcw, RefreshCw, Info, Layers, Zap, Clock, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface EventLoopStepperProps {
	scenarioId: string;
}

export default function EventLoopStepper({ scenarioId }: EventLoopStepperProps) {
	const scenario = SCENARIOS[scenarioId];
	const [step, setStep] = useState(0);

	if (!scenario || !scenario.states[step]) return <div className="text-red-500 p-4 border rounded">Scenario or step data not found</div>;

	const current = scenario.states[step];
	const isLast = step === scenario.states.length - 1;

	const BoxWrapper = ({ children, title, icon: Icon, colorClass, bgColor }: { children: React.ReactNode, title: string, icon: any, colorClass: string, bgColor: string }) => (
		<div className={cn("p-4 flex flex-col h-full transition-colors duration-300", bgColor)}>
			<div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
				<Icon className={cn("w-4 h-4", colorClass)} />
				<h4 className={cn("text-[10px] font-bold uppercase tracking-widest", colorClass)}>{title}</h4>
			</div>
			<div className="flex-1 flex flex-col gap-2 min-h-[120px] bg-background/40 p-2 rounded-lg border border-border/30">
				{children}
			</div>
		</div>
	);

	const StackItem = ({ text }: { text: string }) => (
		<motion.div
			initial={{ scale: 0.9, opacity: 0, y: 10 }}
			animate={{ scale: 1, opacity: 1, y: 0 }}
			exit={{ scale: 0.8, opacity: 0 }}
			className="bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-200 border border-red-200 dark:border-red-500/30 p-1.5 rounded text-center text-[12px] font-mono font-medium transition-colors duration-300"
		>
			{text}
		</motion.div>
	);

	const MicrotaskItem = ({ text }: { text: string }) => (
		<motion.div
			initial={{ x: -10, opacity: 0 }}
			animate={{ x: 0, opacity: 1 }}
			exit={{ x: 10, opacity: 0 }}
			className="bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-500/30 p-1.5 rounded text-center text-[12px] font-mono font-medium transition-colors duration-300"
		>
			{text}
		</motion.div>
	);

	const TaskItem = ({ text }: { text: string }) => (
		<motion.div
			initial={{ x: -10, opacity: 0 }}
			animate={{ x: 0, opacity: 1 }}
			exit={{ x: 10, opacity: 0 }}
			className="bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-200 border border-amber-200 dark:border-amber-500/30 p-1.5 rounded text-center text-[12px] font-mono font-medium transition-colors duration-300"
		>
			{text}
		</motion.div>
	);

	return (
		<Card className="w-full mt-0 mb-10 overflow-hidden border border-border bg-card transition-all duration-300 not-prose">
			<CardHeader className="border-b border-border bg-muted/20 p-4 px-6 space-y-0">
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
					<div className="flex items-center gap-3">
						<div className="bg-blue-600 dark:bg-blue-500 p-2 rounded-lg">
							<RefreshCw className="text-white w-4 h-4" />
						</div>
						<div className="flex flex-col">
							<CardTitle className="text-[14px] font-bold tracking-tight leading-none">Event Loop Visualizer</CardTitle>
						</div>
					</div>

					<div className="flex items-center gap-1 bg-background/80 backdrop-blur p-1 rounded-full border border-border">
						<Button
							variant="ghost"
							size="icon"
							className="rounded-full w-8 h-8"
							onClick={() => setStep(0)}
							disabled={step === 0}
						>
							<RotateCcw className="w-3.5 h-3.5" />
						</Button>
						<div className="text-[10px] font-bold text-muted-foreground px-2 min-w-[50px] text-center border-x border-border/50">
							{step + 1} / {scenario.states.length}
						</div>
						<Button
							variant="ghost"
							size="icon"
							className="rounded-full w-8 h-8 text-blue-600 dark:text-blue-400"
							onClick={() => setStep(Math.min(scenario.states.length - 1, step + 1))}
							disabled={isLast}
						>
							<ArrowRight className="w-4 h-4" />
						</Button>
					</div>
				</div>
			</CardHeader>

			{/* Step Description Section */}
			<div className="px-6 py-3 bg-blue-500/[0.03] dark:bg-blue-500/[0.05] border-b border-border flex items-center gap-3">
				<div className="shrink-0 size-6 rounded-full bg-blue-500/10 flex items-center justify-center mt-0.5">
					<Info className="size-3.5 text-blue-600 dark:text-blue-400" />
				</div>
				<p className="text-xs font-medium text-blue-900/80 dark:text-blue-200/80 italic leading-snug pt-0.5">
					{current.description}
				</p>
			</div>

			<CardContent className="p-0">
				<div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
					<BoxWrapper
						title="Call Stack"
						icon={Layers}
						colorClass="text-red-600 dark:text-red-400"
						bgColor="bg-red-500/[0.02] dark:bg-red-500/[0.03]"
					>
						<AnimatePresence initial={false}>
							{[...current.callStack].reverse().map((item, i) => (
								<StackItem key={`${step}-cs-${item}-${i}`} text={item} />
							))}
							{current.callStack.length === 0 && (
								<div className="flex-1 flex items-center justify-center">
									<span className="text-muted-foreground/30 text-[10px] font-mono tracking-widest uppercase">Idle</span>
								</div>
							)}
						</AnimatePresence>
					</BoxWrapper>

					<BoxWrapper
						title="Microtask"
						icon={Zap}
						colorClass="text-blue-600 dark:text-blue-400"
						bgColor="bg-blue-500/[0.02] dark:bg-blue-500/[0.03]"
					>
						<AnimatePresence initial={false}>
							{current.microtaskQueue.map((item, i) => (
								<MicrotaskItem key={`${step}-mq-${item}-${i}`} text={item} />
							))}
							{current.microtaskQueue.length === 0 && (
								<div className="flex-1 flex items-center justify-center">
									<span className="text-muted-foreground/30 text-[10px] font-mono tracking-widest uppercase">Empty</span>
								</div>
							)}
						</AnimatePresence>
					</BoxWrapper>

					<BoxWrapper
						title="Task Queue"
						icon={Clock}
						colorClass="text-amber-600 dark:text-amber-400"
						bgColor="bg-amber-500/[0.02] dark:bg-amber-500/[0.03]"
					>
						<AnimatePresence initial={false}>
							{current.taskQueue.map((item, i) => (
								<TaskItem key={`${step}-tq-${item}-${i}`} text={item} />
							))}
							{current.taskQueue.length === 0 && (
								<div className="flex-1 flex items-center justify-center">
									<span className="text-muted-foreground/30 text-[10px] font-mono tracking-widest uppercase">Empty</span>
								</div>
							)}
						</AnimatePresence>
					</BoxWrapper>
				</div>

				{/* Console Output Section */}
				<AnimatePresence mode='wait'>
					{current.logs && current.logs.length > 0 && (
						<motion.div
							initial={{ height: 0, opacity: 0 }}
							animate={{ height: 'auto', opacity: 1 }}
							exit={{ height: 0, opacity: 0 }}
							className='bg-slate-950 dark:bg-black border-t border-border'
						>
							<div className='px-4 py-2 border-b border-white/5 flex items-center justify-between'>
								<div className="flex items-center gap-2">
									<Terminal className="w-3 h-3 text-emerald-400" />
									<span className='text-[10px] font-bold text-slate-400 uppercase tracking-widest'>Console Output</span>
								</div>
								<span className='text-[9px] text-slate-600 font-mono italic'>Live simulation</span>
							</div>
							<div className='p-4 space-y-1 font-mono text-[12px]'>
								{current.logs.map((log, i) => (
									<motion.div
										initial={{ x: -10, opacity: 0 }}
										animate={{ x: 0, opacity: 1 }}
										key={`${step}-log-${i}`}
										className='text-emerald-500 flex items-center gap-2'
									>
										<span className='text-emerald-900/50'>›</span>
										{log}
									</motion.div>
								))}
							</div>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Visual Legend / Helper */}
				<div className="bg-muted/30 p-2 border-t border-border flex flex-wrap gap-4 items-center justify-center">
					<div className="flex gap-4">
						<div className="flex items-center gap-1.5">
							<div className="w-2 h-2 rounded-full bg-red-500" />
							<span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Stack</span>
						</div>
						<div className="flex items-center gap-1.5 border-l border-border pl-4">
							<div className="w-2 h-2 rounded-full bg-blue-500" />
							<span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Microtasks (Priority)</span>
						</div>
						<div className="flex items-center gap-1.5 border-l border-border pl-4">
							<div className="w-2 h-2 rounded-full bg-amber-500" />
							<span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">Tasks (Timers)</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card >
	);
}
