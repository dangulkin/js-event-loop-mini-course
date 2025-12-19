
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface Step {
  description: string;
  stack: string[];
  microtasks: string[];
  macrotasks: string[];
  output: string[];
}

const STEPS: Step[] = [
  {
    description: "Start of script execution.",
    stack: ["main()"],
    microtasks: [],
    macrotasks: [],
    output: []
  },
  {
    description: "console.log('Script start') is pushed and executed.",
    stack: ["console.log('Script start')", "main()"],
    microtasks: [],
    macrotasks: [],
    output: ["Script start"]
  },
  {
    description: "setTimeout called. Browser schedules timer in Web APIs.",
    stack: ["setTimeout(..., 0)", "main()"],
    microtasks: [],
    macrotasks: [],
    output: ["Script start"]
  },
  {
    description: "Timer expires immediately, callback pushed to Task Queue.",
    stack: ["main()"],
    microtasks: [],
    macrotasks: ["setTimeout callback"],
    output: ["Script start"]
  },
  {
    description: "Promise.resolve() creates a microtask.",
    stack: ["Promise.then(...)", "main()"],
    microtasks: ["Promise callback"],
    macrotasks: ["setTimeout callback"],
    output: ["Script start"]
  },
  {
    description: "Main script finishes. Call stack is empty.",
    stack: [],
    microtasks: ["Promise callback"],
    macrotasks: ["setTimeout callback"],
    output: ["Script start"]
  },
  {
    description: "Event Loop checks Microtask Queue. Runs Promise callback.",
    stack: ["Promise callback"],
    microtasks: [],
    macrotasks: ["setTimeout callback"],
    output: ["Script start", "Promise resolved"]
  },
  {
    description: "Microtasks clear. Event Loop takes first item from Macrotask Queue.",
    stack: ["setTimeout callback"],
    microtasks: [],
    macrotasks: [],
    output: ["Script start", "Promise resolved"]
  },
  {
    description: "SetTimeout callback finishes. All clear!",
    stack: [],
    microtasks: [],
    macrotasks: [],
    output: ["Script start", "Promise resolved", "Timeout callback"]
  }
];

export const EventLoopStepper: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const step = STEPS[currentStep];

  return (
    <Card className="my-10 overflow-hidden shadow-lg border-primary">
      <CardHeader className="bg-primary text-primary-foreground">
        <CardTitle className="text-xl">Event Loop Visualizer</CardTitle>
        <p className="text-primary-foreground/80 text-sm">Step-by-step through a mixed async script.</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Call Stack */}
          <div className="space-y-2">
            <h4 className="font-bold text-sm uppercase text-muted-foreground">Call Stack</h4>
            <div className="border-2 border-dashed rounded-lg h-40 flex flex-col-reverse p-2 gap-1 bg-slate-50">
              {step.stack.map((item, i) => (
                <div key={i} className="bg-blue-500 text-white text-[10px] p-2 rounded shadow-sm text-center animate-in fade-in slide-in-from-bottom-2">
                  {item}
                </div>
              ))}
              {step.stack.length === 0 && <span className="text-muted-foreground text-[10px] m-auto italic">Empty</span>}
            </div>
          </div>

          {/* Queues */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-pink-600">Microtask Queue</h4>
              <div className="border-2 border-pink-100 rounded-lg h-16 flex items-center p-2 gap-2 overflow-x-auto bg-pink-50/30">
                {step.microtasks.map((item, i) => (
                  <div key={i} className="bg-pink-500 text-white text-[10px] p-1.5 rounded whitespace-nowrap shadow-sm">
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-xs uppercase text-amber-600">Macrotask Queue</h4>
              <div className="border-2 border-amber-100 rounded-lg h-16 flex items-center p-2 gap-2 overflow-x-auto bg-amber-50/30">
                {step.macrotasks.map((item, i) => (
                  <div key={i} className="bg-amber-500 text-white text-[10px] p-1.5 rounded whitespace-nowrap shadow-sm">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Console */}
          <div className="space-y-2">
            <h4 className="font-bold text-sm uppercase text-muted-foreground">Console</h4>
            <div className="bg-slate-900 rounded-lg h-40 p-4 font-mono text-[10px] text-green-400 overflow-y-auto shadow-inner">
              {step.output.map((line, i) => (
                <div key={i}>{`> ${line}`}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center bg-muted p-4 rounded-lg gap-4">
          <div className="text-sm font-medium flex-1">
            <span className="text-primary font-bold mr-2">Step {currentStep + 1}:</span>
            {step.description}
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              Back
            </Button>
            <Button 
              variant="primary" 
              size="sm" 
              onClick={() => setCurrentStep(Math.min(STEPS.length - 1, currentStep + 1))}
              disabled={currentStep === STEPS.length - 1}
            >
              {currentStep === STEPS.length - 1 ? 'Finished' : 'Next Step'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
