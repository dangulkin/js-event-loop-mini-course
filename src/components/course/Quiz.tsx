
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCourseStore } from '../../stores/courseStore';

interface QuizProps {
  id: string;
  lessonSlug: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const Quiz: React.FC<QuizProps> = ({ id, lessonSlug, question, options, correctIndex, explanation }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  
  const { quizResults, setQuizResult } = useCourseStore();
  const savedResult = quizResults[lessonSlug]?.[id];

  useEffect(() => {
    if (savedResult) {
      setSubmitted(true);
      // We don't necessarily know which one they picked if we only store correct/wrong, 
      // but for this course we just show they're done.
    }
  }, [savedResult]);

  const handleSubmit = () => {
    if (selected === null) return;
    const isCorrect = selected === correctIndex;
    setSubmitted(true);
    setQuizResult(lessonSlug, id, { answered: true, correct: isCorrect });
  };

  return (
    <Card className="my-8 border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="text-lg">Knowledge Check</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-medium">{question}</p>
        <div className="grid gap-2">
          {options.map((option, idx) => (
            <button
              key={idx}
              disabled={submitted}
              onClick={() => setSelected(idx)}
              className={`text-left p-3 rounded-md border transition-all ${
                selected === idx 
                  ? 'border-primary bg-primary/10 ring-1 ring-primary' 
                  : 'border-input hover:bg-accent'
              } ${
                submitted && idx === correctIndex ? 'border-green-500 bg-green-50' : ''
              } ${
                submitted && selected === idx && idx !== correctIndex ? 'border-red-500 bg-red-50' : ''
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        {!submitted ? (
          <Button onClick={handleSubmit} disabled={selected === null} className="w-full sm:w-auto">
            Check Answer
          </Button>
        ) : (
          <div className="w-full space-y-3">
            <div className={`p-3 rounded-md ${selected === correctIndex ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {selected === correctIndex ? '✓ Correct!' : '✗ Not quite.'}
            </div>
            <div className="text-sm text-muted-foreground bg-muted p-4 rounded-md italic">
              <strong>Explanation:</strong> {explanation}
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
};
