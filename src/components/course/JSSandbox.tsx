import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCourseStore } from '@/stores/courseStore';
import { Play, RefreshCw, Trash2, Terminal } from 'lucide-react';

interface JSSandboxProps {
	lessonSlug: string;
	initialCode?: string;
	title?: string;
}

export default function JSSandbox({ lessonSlug, initialCode = '', title = 'Interactive Sandbox' }: JSSandboxProps) {
	const { sandboxCodeByLesson, saveSandboxCode } = useCourseStore();
	const [code, setCode] = useState(initialCode);
	const [logs, setLogs] = useState<string[]>([]);
	const [error, setError] = useState<string | null>(null);

	// Load from store or init
	useEffect(() => {
		if (sandboxCodeByLesson[lessonSlug]) {
			setCode(sandboxCodeByLesson[lessonSlug]);
		} else if (initialCode) {
			setCode(initialCode);
		}
	}, []);

	const runCode = async () => {
		setLogs([]);
		setError(null);
		saveSandboxCode(lessonSlug, code);

		const capturedLogs: string[] = [];

		try {
			// Mock console
			const mockConsole = {
				log: (...args: any[]) => {
					const msg = args.map((a) => String(a)).join(' ');
					capturedLogs.push(msg);
					setLogs((prev) => [...prev, msg]);
				},
				error: (...args: any[]) => {
					const msg = args.map((a) => String(a)).join(' ');
					capturedLogs.push(`[Error] ${msg}`);
					setLogs((prev) => [...prev, `[Error] ${msg}`]);
				},
			};

			// Wrap in a function to isolate variables lightly
			const runUserCode = new Function(
				'console',
				`
            return (async () => {
                try {
                    ${code}
                } catch (e) {
                    console.error(e.message);
                }
            })();
        `
			);

			await runUserCode(mockConsole);
		} catch (e: any) {
			setError(e.message);
		}
	};

	return (
		<Card className='w-full mt-0 mb-10 bg-card border border-border overflow-hidden transition-colors duration-300 not-prose'>
			<CardHeader className='bg-muted/30 border-b border-border p-4 px-6 min-h-[60px] flex flex-col justify-center'>
				<div className='flex justify-between items-center'>
					<div className="flex items-center gap-2">
						<div className="p-1 rounded bg-muted">
							<Terminal className="w-3.5 h-3.5 text-muted-foreground" />
						</div>
						<CardTitle className='text-[13px] font-bold text-muted-foreground uppercase tracking-widest leading-none'>
							{title}
						</CardTitle>
					</div>
					<div className='flex gap-2 text-muted-foreground'>
						<Button
							variant='ghost'
							size='icon'
							className="w-8 h-8 rounded-lg"
							onClick={() => {
								setCode(initialCode);
								setLogs([]);
							}}
							title='Reset Code'>
							<RefreshCw className='w-3.5 h-3.5' />
						</Button>
					</div>
				</div>
			</CardHeader>

			<div className='grid md:grid-cols-2 h-[400px] divide-x divide-border'>
				{/* Editor */}
				<div className='relative bg-slate-950 dark:bg-black flex flex-col'>
					<div className="bg-white/5 dark:bg-white/5 px-4 py-1.5 border-b border-white/10 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
						Editor
					</div>
					<textarea
						value={code}
						onChange={(e) => setCode(e.target.value)}
						className='w-full h-full bg-transparent text-slate-300 font-mono text-[13px] p-6 resize-none focus:outline-none leading-6'
						spellCheck='false'
					/>
					<div className='absolute bottom-4 right-4 z-10'>
						<Button
							onClick={runCode}
							className='rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 border-b-4 border-emerald-800 active:border-b-0 active:translate-y-1 transition-all h-9'>
							<Play className='w-3.5 h-3.5 mr-2 fill-current' /> RUN
						</Button>
					</div>
				</div>

				{/* Console output */}
				<div className='bg-muted/10 font-mono text-[13px] flex flex-col overflow-hidden'>
					<div className='bg-muted/50 dark:bg-muted/10 px-4 py-1.5 border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex justify-between items-center'>
						<span>Console Output</span>
						{logs.length > 0 && (
							<button
								onClick={() => setLogs([])}
								className='hover:text-red-500 transition-colors uppercase tracking-widest flex items-center gap-1'>
								<Trash2 className='w-3 h-3' /> Clear
							</button>
						)}
					</div>

					<div className='flex-1 p-6 overflow-y-auto space-y-2 bg-slate-50 dark:bg-transparent'>
						{logs.length === 0 && !error && (
							<span className='text-muted-foreground/40 italic text-xs tracking-tight'>
								Wait for output...
							</span>
						)}
						{logs.map((log, i) => (
							<div
								key={i}
								className='border-b border-border/50 pb-1.5 last:border-0 text-foreground/80 font-medium'>
								<span className="text-blue-500 dark:text-blue-400 mr-2">›</span>{log}
							</div>
						))}
						{error && (
							<div className='text-red-600 dark:text-red-400 mt-2 p-3 bg-red-100/50 dark:bg-red-900/10 border border-red-200 dark:border-red-500/20 rounded'>
								<strong className="block text-xs uppercase mb-1 font-bold">Runtime Error</strong>
								{error}
							</div>
						)}
					</div>
				</div>
			</div>
		</Card>
	);
}
