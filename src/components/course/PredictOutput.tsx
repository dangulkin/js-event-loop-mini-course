
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCourseStore } from '../../stores/courseStore';

interface PredictOutputProps {
  id: string;
  lessonSlug: string;
  code: string;
  expectedOutput: string;
  hint?: string;
}

export const PredictOutput: React.FC<PredictOutputProps> = ({ id, lessonSlug, code, expectedOutput, hint }) => {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showHint, setShowHint] = useState(false);
  
  const { recordPredictAttempt, predictOutputAttempts } = useCourseStore();
  const state = predictOutputAttempts[lessonSlug]?.[id];

  const checkOutput = () => {
    const isCorrect = input.trim() === expectedOutput.trim();
    setFeedback(isCorrect ? 'correct' : 'wrong');
    recordPredictAttempt(lessonSlug, id, isCorrect);
  };

  return (
    <Card className="my-8 overflow-hidden">
      <CardHeader className="bg-muted/50 py-3">
        <CardTitle className="text-sm font-mono flex justify-between items-center">
          <span>Predict the Console Output</span>
          {state?.solved && <span className="text-green-600 font-sans">✓ Solved</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-sm overflow-x-auto">
          <code>{code}</code>
        </pre>
        <div className="p-4 space-y-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">What will be printed?</label>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 1 2 3"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {feedback === 'wrong' && (
            <p className="text-sm text-red-500 font-medium">Try again! Hint: remember the execution order.</p>
          )}
          {showHint && hint && (
            <p className="text-sm text-blue-600 bg-blue-50 p-2 rounded italic">Hint: {hint}</p>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={checkOutput} size="sm" variant={feedback === 'correct' ? 'secondary' : 'primary'}>
          Check
        </Button>
        {hint && !feedback && (
          <Button onClick={() => setShowHint(!showHint)} size="sm" variant="ghost">
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>
        )}
        {feedback === 'correct' && (
          <span className="text-green-600 font-medium text-sm ml-auto flex items-center">Success!</span>
        )}
      </CardFooter>
    </Card>
  );
};
