
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCourseStore } from '../../stores/courseStore';

interface JSSandboxProps {
  lessonSlug: string;
  initialCode?: string;
}

export const JSSandbox: React.FC<JSSandboxProps> = ({ lessonSlug, initialCode = "// Type your code here\nconsole.log('Hello Event Loop!');" }) => {
  const { sandboxCodeByLesson, saveSandboxCode } = useCourseStore();
  const [code, setCode] = useState(sandboxCodeByLesson[lessonSlug] || initialCode);
  const [logs, setLogs] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const runCode = () => {
    setLogs([]);
    saveSandboxCode(lessonSlug, code);
    
    if (!iframeRef.current) return;

    // A safe way to execute code and capture console.log in an iframe
    const html = `
      <html>
        <body>
          <script>
            (function() {
              const oldLog = console.log;
              console.log = function(...args) {
                window.parent.postMessage({ type: 'log', content: args.join(' ') }, '*');
                oldLog.apply(console, args);
              };
              window.onerror = function(msg) {
                window.parent.postMessage({ type: 'error', content: msg }, '*');
              }
              try {
                ${code}
              } catch(e) {
                window.parent.postMessage({ type: 'error', content: e.message }, '*');
              }
            })();
          </script>
        </body>
      </html>
    `;

    const blob = new Blob([html], { type: 'text/html' });
    iframeRef.current.src = URL.createObjectURL(blob);
  };

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data.type === 'log') {
        setLogs(prev => [...prev, e.data.content]);
      } else if (e.data.type === 'error') {
        setLogs(prev => [...prev, `Error: ${e.data.content}`]);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  return (
    <Card className="my-10 overflow-hidden border-2 border-primary/20">
      <div className="bg-slate-800 text-slate-100 px-4 py-2 text-xs font-mono uppercase tracking-wider flex justify-between items-center">
        <span>JS Sandbox</span>
        <span className="text-slate-400">client-side isolation</span>
      </div>
      <CardContent className="p-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x h-[400px]">
        <div className="flex-1 relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full p-4 font-mono text-sm bg-slate-900 text-slate-100 focus:outline-none resize-none"
            spellCheck={false}
          />
        </div>
        <div className="w-full md:w-1/3 bg-slate-50 flex flex-col">
          <div className="px-3 py-1 border-b text-[10px] font-bold text-muted-foreground uppercase">Console Output</div>
          <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1">
            {logs.length === 0 ? (
              <span className="text-muted-foreground italic">No output yet. Click "Run Code".</span>
            ) : (
              logs.map((log, i) => (
                <div key={i} className={`${log.startsWith('Error:') ? 'text-red-500' : 'text-slate-700'}`}>
                  {`> ${log}`}
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-slate-800 p-2 flex justify-end gap-2">
        <Button size="sm" variant="primary" onClick={runCode}>
          Run Code
        </Button>
        <iframe ref={iframeRef} className="hidden" />
      </CardFooter>
    </Card>
  );
};
