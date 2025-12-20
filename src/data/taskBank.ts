export type PredictTask = {
	id: string;
	lessonSlug: string;
	prompt?: string;
	code: string;
	expectedOutput: string[];
	hint?: string;
	explanation: string;
};

export type QuizQuestion = {
	id: string;
	lessonSlug: string;
	question: string;
	options: string[];
	correctIndex: number;
	explanation: string;
};

export type StepperScenario = {
	id: string;
	states: {
		callStack: string[];
		microtaskQueue: string[];
		taskQueue: string[];
		description: string;
		logs?: string[];
		highlightCode?: string;
	}[];
};

export const PREDICT_TASKS: PredictTask[] = [
	{
		id: "P1",
		lessonSlug: "runtime-basics",
		prompt: "Mastering the Call Stack sequence.",
		code: `function alpha() {
  console.log("A");
}

function beta() {
  console.log("B");
  gamma();
}

function gamma() {
  console.log("C");
}

beta();
alpha();`,
		expectedOutput: ["B", "C", "A"],
		hint: "Follow the execution flow! Which function is called first?",
		explanation: "Step 1: **beta()** is called first. Step 2: Inside **beta()**, it logs \"B\" and then calls **gamma()**. Step 3: **gamma()** logs \"C\" and finishes. Step 4: **beta()** finishes. Step 5: Only now **alpha()** is called, which logs \"A\". Expected output: **B, C, A**"
	},
	{
		id: "P2",
		lessonSlug: "runtime-basics",
		code: `function late() {
  console.log("A");
}

console.log("B");

(function() {
  console.log("C");
  late();
})();

console.log("D");`,
		expectedOutput: ["B", "C", "A", "D"],
		explanation: "1. **'B'** logs first (sync). 2. The IIFE executes immediately, logging **'C'**. 3. Inside the IIFE, **late()** is called and pushed onto the stack, logging **'A'**. 4. Finally, the last sync log **'D'** runs. Output: **B, C, A, D**"
	},
	{
		id: "P3",
		lessonSlug: "tasks-timers",
		code: `setTimeout(() => console.log("A"), 0);
console.log("B");
setTimeout(() => console.log("C"), 0);
console.log("D");`,
		expectedOutput: ["B", "D", "A", "C"],
		explanation: "Step 1: Two timers are scheduled (A then C). Step 2: **'B'** and **'D'** log synchronously. Step 3: Stack is empty, Event Loop processes Task Queue in order: **'A'**, then **'C'**. Output: **B, D, A, C**"
	},
	{
		id: "P4",
		lessonSlug: "tasks-timers",
		code: `setTimeout(() => console.log("C"), 0);
setTimeout(() => console.log("A"), 0);
console.log("B");`,
		expectedOutput: ["B", "C", "A"],
		hint: "Timers are processed in the order they were added to the queue.",
		explanation: "1. Both timers enter Task Queue: [C, A]. 2. **'B'** logs synchronously. 3. Loop takes tasks one by one. Output: **B, C, A**"
	},
	{
		id: "P5",
		lessonSlug: "microtasks",
		code: `Promise.resolve().then(() => console.log("A"));
console.log("B");
Promise.resolve().then(() => console.log("C"));`,
		expectedOutput: ["B", "A", "C"],
		explanation: "Step 1: Two microtasks are queued (A then C). Step 2: **'B'** logs synchronously. Step 3: Stack empty, loop drains Microtask Queue completely: **'A'** then **'C'**. Output: **B, A, C**"
	},
	{
		id: "P6",
		lessonSlug: "microtasks",
		code: `Promise.resolve().then(() => console.log("B"));
Promise.resolve().then(() => console.log("A"));
console.log("C");`,
		expectedOutput: ["C", "B", "A"],
		explanation: "Microtasks follow FIFO but only run after synchronous code. **'C'** is sync, then the queue [B, A] is drained. Output: **C, B, A**"
	},
	{
		id: "P7",
		lessonSlug: "micro-vs-macro",
		code: `setTimeout(() => console.log("A"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("B");`,
		expectedOutput: ["B", "C", "A"],
		explanation: "Step 1: **'B'** logs synchronously. Step 2: Microtask queue has **'C'**, Task queue has **'A'**. Step 3: Microtasks always win. Output: **B, C, A**"
	},
	{
		id: "P8",
		lessonSlug: "micro-vs-macro",
		code: `setTimeout(() => {
  console.log("A");
  Promise.resolve().then(() => console.log("B"));
}, 0);

Promise.resolve().then(() => console.log("C"));

console.log("D");`,
		expectedOutput: ["D", "C", "A", "B"],
		explanation: "1. **'D'** (sync) runs first. 2. **'C'** (microtask) runs next. 3. Loop moves to tasks and runs **'A'**. 4. Inside 'A', a new microtask **'B'** is queued. 5. This microtask runs *before* any other hypothetical tasks. Output: **D, C, A, B**"
	},
	{
		id: "P9",
		lessonSlug: "practice-pack",
		code: `console.log("S");

setTimeout(() => {
  console.log("T1");
  Promise.resolve().then(() => console.log("P3"));
}, 0);

Promise.resolve().then(() => {
  console.log("P1");
  setTimeout(() => console.log("T2"), 0);
}).then(() => {
  console.log("P2");
});

console.log("E");`,
		expectedOutput: ["S", "E", "P1", "P2", "T1", "P3", "T2"],
		explanation: "Step 1: **\"S\"** and **\"E\"** log synchronously. Step 2: **T1** enters Task Queue, **P1** enters Microtask Queue. Step 3: Run **P1**, which schedules **T2** (at the back of Task Queue) and returns a resolved promise, scheduling **P2** as a new microtask. Step 4: Run **P2** (Microtask Queue must be empty before moving to tasks). Step 5: Run **T1** from Task Queue. Inside it, **P3** is scheduled as a microtask. Step 6: **Crucially**, the loop drains microtasks *immediately* after T1 context finishes, logging **\"P3\"**. Step 7: Finally, run **T2**. Expected output: **S, E, P1, P2, T1, P3, T2**"
	},
	{
		id: "P10",
		lessonSlug: "practice-pack",
		code: `setTimeout(() => console.log("T"), 0);

Promise.resolve().then(() => {
  console.log("P1");
  setTimeout(() => console.log("T2"), 0);
});

console.log("S");`,
		expectedOutput: ["S", "P1", "T", "T2"],
		explanation: "1. **\"S\"** logs first (synchronous). 2. **P1** runs next (microtask queue drains before tasks). 3. **T2** is scheduled inside P1, so it enters the Task Queue *behind* the existing task **T**. 4. The loop runs **T**, then **T2**. Expected output: **S, P1, T, T2**"
	}
];

export const QUIZZES: QuizQuestion[] = [
	{
		id: "Q1",
		lessonSlug: "runtime-basics",
		question: "In what order are functions processed in the call stack?",
		options: [
			"FIFO (First In, First Out)",
			"LIFO (Last In, First Out)",
			"Randomly based on performance"
		],
		correctIndex: 1,
		explanation: "The call stack is a LIFO structure. The last function 'pushed' onto the stack is the first one 'popped' off after it returns."
	},
	{
		id: "Q1-bis",
		lessonSlug: "runtime-basics",
		question: "What is the very first thing pushed onto the call stack when a script starts?",
		options: [
			"The first function call",
			"The Global Execution Context",
			"An empty array"
		],
		correctIndex: 1,
		explanation: "Even before any functions are called, the JavaScript engine creates a Global Execution Context and pushes it onto the stack."
	},
	{
		id: "Q1-promise",
		lessonSlug: "microtasks",
		question: "When does a Promise.then callback run relative to the current synchronous script?",
		options: [
			"Before the current script finishes",
			"After the current script finishes and the call stack is empty, via the microtask queue",
			"Simultaneously on a separate thread"
		],
		correctIndex: 1,
		explanation: "Promise handlers are microtasks. They wait in their own queue until the current synchronous script is fully finished and the stack is clear."
	},
	{
		id: "Q2",
		lessonSlug: "tasks-timers",
		question: "What does `setTimeout(fn, 0)` guarantee?",
		options: [
			"fn runs immediately after the current line, even if other synchronous code is still running",
			"fn runs after at least 0ms, scheduled as a later task after the current script and pending microtasks",
			"fn interrupts the current function to ensure timing accuracy"
		],
		correctIndex: 1,
		explanation: "setTimeout schedules fn as a macrotask. It can only run after the current synchronous script finishes and the call stack is idle."
	},
	{
		id: "Q3",
		lessonSlug: "microtasks",
		question: "If a microtask schedules another microtask, when does the new microtask run?",
		options: [
			"In the next tick after timers",
			"Immediately, as part of draining the microtask queue in the same turn before moving on",
			"Only after a browser render"
		],
		correctIndex: 1,
		explanation: "The Event Loop will not move to the next task until the microtask queue is completely empty. This includes microtasks added while the queue is already draining."
	},
	{
		id: "Q4",
		lessonSlug: "micro-vs-macro",
		question: "In our simplified browser model, which runs first after the current script finishes?",
		options: [
			"One timer callback",
			"A render always happens first",
			"All microtasks"
		],
		correctIndex: 2,
		explanation: "Microtasks (Promise.then, queueMicrotask) run before macrotasks (setTimeout, setInterval)."
	},
	{
		id: "Q5",
		lessonSlug: "practice-pack",
		question: "Best method to predict output order?",
		options: [
			"Mark synchronous logs first, then microtasks, then timers/tasks",
			"Guess and run it",
			"Assume timers always win"
		],
		correctIndex: 0,
		explanation: "Systematic reasoning based on queues: current code → microtasks → timers. This repeats for each task."
	}
];

export const SCENARIOS: Record<string, StepperScenario> = {
	S0: {
		id: "S0",
		states: [
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Global execution context created and pushed onto the stack. Script starts.",
				logs: []
			},
			{
				callStack: ["global", "a()"],
				microtaskQueue: [],
				taskQueue: [],
				description: "a() is called; a new stack frame is pushed on top of the stack.",
				logs: []
			},
			{
				callStack: ["global", "a()"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Inside a()'s context: console.log('hello') executes synchronously.",
				logs: ["hello"]
			},
			{
				callStack: ["global", "a()", "b()"],
				microtaskQueue: [],
				taskQueue: [],
				description: "a() calls b(). A new execution context for b() is pushed on top.",
				logs: ["hello"]
			},
			{
				callStack: ["global", "a()", "b()"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Inside b()'s context: console.log('world') executes.",
				logs: ["hello", "world"]
			},
			{
				callStack: ["global", "a()"],
				microtaskQueue: [],
				taskQueue: [],
				description: "b() finishes and its stack frame is popped from the stack.",
				logs: ["hello", "world"]
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "a() finishes and its stack frame is popped. We return to global context.",
				logs: ["hello", "world"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: [],
				description: "Main script execution finished. Global context is popped. Stack is now idle.",
				logs: ["hello", "world"]
			}
		]
	},
	S1: {
		id: "S1",
		states: [
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Script starts. Global Execution Context is pushed onto the stack.",
				logs: []
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "console.log('start') executes synchronously.",
				logs: ["start"]
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: ["timeout_callback"],
				description: "setTimeout(..., 0) is called. The browser puts the callback into the Task Queue.",
				logs: ["start"]
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: ["timeout_callback"],
				description: "console.log('end') executes synchronously.",
				logs: ["start", "end"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: ["timeout_callback"],
				description: "Script finished. Global context is popped. The Call Stack is now empty.",
				logs: ["start", "end"]
			},
			{
				callStack: ["timeout_callback"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Event Loop picks the first task from the queue and pushes it onto the stack.",
				logs: ["start", "end"]
			},
			{
				callStack: ["timeout_callback"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Inside timeout_callback: console.log('timeout') executes.",
				logs: ["start", "end", "timeout"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: [],
				description: "Task complete. Stack is idle again.",
				logs: ["start", "end", "timeout"]
			}
		]
	},
	S2: {
		id: "S2",
		states: [
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Script starts. Global Execution Context is pushed onto the stack.",
				logs: []
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "console.log('start') executes synchronously.",
				logs: ["start"]
			},
			{
				callStack: ["global"],
				microtaskQueue: ["promise_callback"],
				taskQueue: [],
				description: "Promise.resolve().then(...) is called. The callback is added to the Microtask Queue.",
				logs: ["start"]
			},
			{
				callStack: ["global"],
				microtaskQueue: ["promise_callback"],
				taskQueue: [],
				description: "console.log('end') executes synchronously.",
				logs: ["start", "end"]
			},
			{
				callStack: [],
				microtaskQueue: ["promise_callback"],
				taskQueue: [],
				description: "Main script finished. Stack is empty. Event Loop now checks the Microtask Queue.",
				logs: ["start", "end"]
			},
			{
				callStack: ["promise_callback"],
				microtaskQueue: [],
				taskQueue: [],
				description: "The Event Loop moves the first microtask to the Call Stack.",
				logs: ["start", "end"]
			},
			{
				callStack: ["promise_callback"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Inside promise_callback: console.log('p1') executes.",
				logs: ["start", "end", "p1"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: [],
				description: "Microtask complete. Queue is empty. Stack is idle.",
				logs: ["start", "end", "p1"]
			}
		]
	},
	S3: {
		id: "S3",
		states: [
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Script starts.",
				logs: []
			},
			{
				callStack: ["global"],
				microtaskQueue: [],
				taskQueue: ["timer_A"],
				description: "setTimeout schedules Task 'timer_A'.",
				logs: []
			},
			{
				callStack: ["global"],
				microtaskQueue: ["promise_C"],
				taskQueue: ["timer_A"],
				description: "Promise schedules Microtask 'promise_C'.",
				logs: []
			},
			{
				callStack: ["global"],
				microtaskQueue: ["promise_C"],
				taskQueue: ["timer_A"],
				description: "console.log('B') runs synchronously.",
				logs: ["B"]
			},
			{
				callStack: [],
				microtaskQueue: ["promise_C"],
				taskQueue: ["timer_A"],
				description: "Stack empty. Priority: Drain Microtask Queue first.",
				logs: ["B"]
			},
			{
				callStack: ["promise_C"],
				microtaskQueue: [],
				taskQueue: ["timer_A"],
				description: "Executing microtask: console.log('C').",
				logs: ["B", "C"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: ["timer_A"],
				description: "Microtasks drained. Moving to Task Queue.",
				logs: ["B", "C"]
			},
			{
				callStack: ["timer_A"],
				microtaskQueue: [],
				taskQueue: [],
				description: "Executing task: console.log('A').",
				logs: ["B", "C", "A"]
			},
			{
				callStack: [],
				microtaskQueue: [],
				taskQueue: [],
				description: "All clear. Event Loop idle.",
				logs: ["B", "C", "A"]
			}
		]
	},
	S4: {
		id: "S4",
		states: [
			{ callStack: ["global"], microtaskQueue: [], taskQueue: [], description: "Script starts.", logs: [] },
			{ callStack: ["global"], microtaskQueue: [], taskQueue: [], description: "console.log('S') runs.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb"], taskQueue: [], description: "Promise.resolve().then(...) schedules P1 microtask.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb"], taskQueue: ["T_cb"], description: "setTimeout(...) schedules T task.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb"], taskQueue: ["T_cb"], description: "console.log('E') runs.", logs: ["S", "E"] },
			{ callStack: [], microtaskQueue: ["P1_cb"], taskQueue: ["T_cb"], description: "Stack empty. Draining microtasks.", logs: ["S", "E"] },
			{ callStack: ["P1_cb"], microtaskQueue: [], taskQueue: ["T_cb"], description: "P1_cb starts.", logs: ["S", "E"] },
			{ callStack: ["P1_cb"], microtaskQueue: [], taskQueue: ["T_cb"], description: "console.log('P1') runs.", logs: ["S", "E", "P1"] },
			{ callStack: ["P1_cb"], microtaskQueue: ["P2_cb"], taskQueue: ["T_cb"], description: "P1 schedules another microtask P2.", logs: ["S", "E", "P1"] },
			{ callStack: [], microtaskQueue: ["P2_cb"], taskQueue: ["T_cb"], description: "P1 popped. Queue NOT empty. Drain continues.", logs: ["S", "E", "P1"] },
			{ callStack: ["P2_cb"], microtaskQueue: [], taskQueue: ["T_cb"], description: "P2_cb starts.", logs: ["S", "E", "P1"] },
			{ callStack: ["P2_cb"], microtaskQueue: [], taskQueue: ["T_cb"], description: "console.log('P2') runs.", logs: ["S", "E", "P1", "P2"] },
			{ callStack: [], microtaskQueue: [], taskQueue: ["T_cb"], description: "Microtasks drained. Moving to tasks.", logs: ["S", "E", "P1", "P2"] },
			{ callStack: ["T_cb"], microtaskQueue: [], taskQueue: [], description: "T_cb starts.", logs: ["S", "E", "P1", "P2"] },
			{ callStack: ["T_cb"], microtaskQueue: [], taskQueue: [], description: "console.log('T') runs.", logs: ["S", "E", "P1", "P2", "T"] },
			{ callStack: [], microtaskQueue: [], taskQueue: [], description: "Task complete.", logs: ["S", "E", "P1", "P2", "T"] }
		]
	},
	S5: {
		id: "S5",
		states: [
			{ callStack: ["global"], microtaskQueue: [], taskQueue: [], description: "Script starts.", logs: [] },
			{ callStack: ["global"], microtaskQueue: [], taskQueue: [], description: "console.log('S') runs.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: [], taskQueue: ["T1_cb"], description: "setTimeout 1 schedules T1.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: [], taskQueue: ["T1_cb", "T2_cb"], description: "setTimeout 2 schedules T2. Task Queue now has 2 items.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Promise 1 schedules P1.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb", "P2_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Promise 2 schedules P2. Microtask Queue now has 2 items.", logs: ["S"] },
			{ callStack: ["global"], microtaskQueue: ["P1_cb", "P2_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "console.log('E') runs.", logs: ["S", "E"] },
			{ callStack: [], microtaskQueue: ["P1_cb", "P2_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Stack empty. Draining microtasks.", logs: ["S", "E"] },
			{ callStack: ["P1_cb"], microtaskQueue: ["P2_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Run P1. It is popped from Microtask Queue into Call Stack.", logs: ["S", "E"] },
			{ callStack: ["P1_cb"], microtaskQueue: ["P2_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Inside P1: log 'P1'.", logs: ["S", "E", "P1"] },
			{ callStack: ["P1_cb"], microtaskQueue: ["P2_cb", "P3_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "P1 schedules a new microtask P3.", logs: ["S", "E", "P1"] },
			{ callStack: [], microtaskQueue: ["P2_cb", "P3_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "P1 finishes and is popped from stack.", logs: ["S", "E", "P1"] },
			{ callStack: ["P2_cb"], microtaskQueue: ["P3_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Next microtask P2 enters the stack.", logs: ["S", "E", "P1"] },
			{ callStack: ["P2_cb"], microtaskQueue: ["P3_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "Inside P2: log 'P2'.", logs: ["S", "E", "P1", "P2"] },
			{ callStack: [], microtaskQueue: ["P3_cb"], taskQueue: ["T1_cb", "T2_cb"], description: "P2 finishes. Drain continues as queue is NOT empty.", logs: ["S", "E", "P1", "P2"] },
			{ callStack: ["P3_cb"], microtaskQueue: [], taskQueue: ["T1_cb", "T2_cb"], description: "Run P3 (scheduled earlier by P1).", logs: ["S", "E", "P1", "P2"] },
			{ callStack: ["P3_cb"], microtaskQueue: [], taskQueue: ["T1_cb", "T2_cb"], description: "Inside P3: log 'P3'.", logs: ["S", "E", "P1", "P2", "P3"] },
			{ callStack: [], microtaskQueue: [], taskQueue: ["T1_cb", "T2_cb"], description: "Microtask Queue finally empty. Event Loop moves to Task Queue.", logs: ["S", "E", "P1", "P2", "P3"] },
			{ callStack: ["T1_cb"], microtaskQueue: [], taskQueue: ["T2_cb"], description: "Event Loop takes the first task T1.", logs: ["S", "E", "P1", "P2", "P3"] },
			{ callStack: ["T1_cb"], microtaskQueue: [], taskQueue: ["T2_cb"], description: "Inside T1: log 'T1'.", logs: ["S", "E", "P1", "P2", "P3", "T1"] },
			{ callStack: [], microtaskQueue: [], taskQueue: ["T2_cb"], description: "T1 complete. Loop re-checks Microtasks (none), then takes T2.", logs: ["S", "E", "P1", "P2", "P3", "T1"] },
			{ callStack: ["T2_cb"], microtaskQueue: [], taskQueue: [], description: "T2 enters the stack.", logs: ["S", "E", "P1", "P2", "P3", "T1"] },
			{ callStack: ["T2_cb"], microtaskQueue: [], taskQueue: [], description: "Inside T2: log 'T2'.", logs: ["S", "E", "P1", "P2", "P3", "T1", "T2"] },
			{ callStack: [], microtaskQueue: [], taskQueue: [], description: "All tasks complete. Loop returns to idle state.", logs: ["S", "E", "P1", "P2", "P3", "T1", "T2"] }
		]
	}
};
