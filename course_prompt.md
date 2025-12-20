# Prompt (English) — MVP Interactive "JS Event Loop Mini-Course"
**Stack:** Astro (SSG) + React islands + Tailwind + shadcn/ui + Zustand  
**No i18n**, no external APIs, no backend.

You are a senior full-stack engineer **and** course designer. Generate a complete, runnable repository for an interactive **static** mini-course called **"JS Event Loop Mini-Course (MVP)"**. The site must be generated as static HTML (SSG), but include interactive React islands for practice.

Use Astro official integrations for React and MDX: `@astrojs/react` and `@astrojs/mdx`. Use Astro client directives (`client:load`, `client:visible`, `client:idle`, `client:only`) correctly to control hydration. Use Astro content collections for lessons.  
Add Tailwind CSS and build UI with shadcn/ui components (copied into the repo, styled via Tailwind).  
Use Zustand as minimal shared state for progress + persistence.

---

## 1) Course definition (REQUIRED)

### Learning outcomes (MVP)
By the end, the learner can:
- Predict output order for code mixing synchronous code, `setTimeout`, and `Promise.then`.
- Explain why promise handlers (microtasks) run before timers (tasks/macrotasks).
- Apply a repeatable "mark it up" method: sync → microtasks → next task.

### Canonical rules to use for ALL answer keys & explanations
Use this simplified model consistently:
1) Run the current synchronous script ("current task") to completion.
2) Then run **all** microtasks until the microtask queue is empty (microtasks may enqueue more microtasks, and they still run before moving on).
3) Then take the next task from the task queue (e.g., timers) and repeat.

Do **not** rely on engine quirks or non-deterministic browser internals. Keep tasks deterministic.

---

## 2) MVP Syllabus (5 lessons) — REQUIRED

Create **5 lessons** (MDX) in `src/content/lessons/*.mdx` using Astro content collections.
Frontmatter fields:
- `title: string`
- `description: string`
- `order: number`
- `slug: string`
- `durationMinutes: number`

Each lesson must include:
- Short theory blocks + 1 diagram (simple ASCII or HTML/CSS block is fine).
- At least **1 Quiz** and **2 PredictOutput** tasks (from the Task Bank below).
- At least **one** lesson includes **JSSandbox**.
- At least **one** lesson includes **EventLoopStepper** with a predefined scenario.

### Lesson 1 — "Call stack & synchronous execution"
Slug: `runtime-basics`
- Teach: call stack intuition; "current script runs first".
- Include: Quiz Q1, PredictOutput P1 + P2.

### Lesson 2 — "Tasks (macrotasks): timers"
Slug: `tasks-timers`
- Teach: `setTimeout` schedules a task that runs after current script and after microtasks.
- Include: Quiz Q2, PredictOutput P3 + P4.
- Include: EventLoopStepper scenario S1.

### Lesson 3 — "Microtasks: promises & queueMicrotask"
Slug: `microtasks`
- Teach: promise handlers are microtasks; microtasks drain fully.
- Include: Quiz Q3, PredictOutput P5 + P6.

### Lesson 4 — "Microtasks vs tasks: mixed ordering"
Slug: `micro-vs-macro`
- Teach: systematic method; nested scheduling; chaining.
- Include: Quiz Q4, PredictOutput P7 + P8.
- Include: JSSandbox "Edit the code to match target output" using the sandbox.

### Lesson 5 — "Practice set: interview-style"
Slug: `practice-pack`
- Teach: reasoning workflow; avoid guessing.
- Include: Quiz Q5, PredictOutput P9 + P10.
- Optional: EventLoopStepper scenario S2.

---

## 3) Interactive React islands (TypeScript) — REQUIRED

Implement these components (use shadcn/ui primitives for UI):

### 3.1 `<Quiz />`
- Multiple choice + explanation after answering.
- Props: `id`, `question`, `options[]`, `correctIndex`, `explanation`, `lessonSlug`.
- Store result in Zustand + persist.
- Hydration: `client:load`

### 3.2 `<PredictOutput />`
- Shows code snippet and asks user to type expected output (multiline).
- Props: `id`, `lessonSlug`, `prompt`, `code`, `expectedOutput: string[]`, `hint?`, `explanation`.
- "Check", "Hint", "Show explanation".
- Strict comparison by lines (trim end-of-line whitespace).
- Store attempts + correct/incorrect in Zustand + persist.
- Hydration: `client:load`

### 3.3 `<JSSandbox />`
- Textarea + Run.
- Executes JS in isolated iframe; capture `console.log` and show logs in UI.
- Props: `lessonSlug`, `initialCode`, `title?`.
- Persist last code per lesson in Zustand + localStorage.
- Hydration: `client:visible`

### 3.4 `<EventLoopStepper />` (predefined scenario visualizer)
- Not a full interpreter. It replays a predefined sequence of states.
- UI columns: Call Stack / Microtask Queue / Task Queue.
- Props: `scenarioId`.
- Hydration: `client:visible`

### Hydration rule
Avoid touching `window` at module scope; access browser APIs inside `useEffect`. If unavoidable, use `client:only="react"` and explain why.

---

## 4) State & persistence (Zustand) — REQUIRED
Create `useCourseStore` Zustand store:
- `completedLessons: Record<string, boolean>`
- `quizResults: Record<string, { answered: boolean; correct: boolean }>` keyed by quizId
- `predictResults: Record<string, { attempts: number; correct: boolean }>` keyed by predictId
- `sandboxCodeByLesson: Record<string, string>`
Persist to `localStorage` (Zustand persist middleware is allowed).

Zustand is minimal and hook-based; use it as shared state backbone.

---

## 5) Task Bank (MVP) — REQUIRED (NO IMPROVISATION)
Create a hardcoded task bank at `src/data/taskBank.ts` containing EXACTLY these items.

### 5.1 PredictOutput tasks (P1–P10)

**P1** (lesson: runtime-basics)  
Prompt: "Synchronous execution order."  
Code:
```js
console.log("A");
function f() {
  console.log("B");
}
f();
console.log("C");
```
Expected output lines:
- A
- B
- C
Hint: "Only synchronous calls."  
Explanation: "The current script runs top-to-bottom; the function call executes immediately before continuing."

**P2** (lesson: runtime-basics)  
Code:
```js
console.log("start");
(function () {
  console.log("IIFE");
})();
console.log("end");
```
Expected:
- start
- IIFE
- end

**P3** (lesson: tasks-timers)  
Code:
```js
console.log("start");
setTimeout(() => console.log("timeout"), 0);
console.log("end");
```
Expected:
- start
- end
- timeout
Explanation: "Timer callback is a task executed after current script finishes."

**P4** (lesson: tasks-timers)  
Code:
```js
setTimeout(() => console.log("t1"), 0);
setTimeout(() => console.log("t2"), 0);
console.log("sync");
```
Expected:
- sync
- t1
- t2
Hint: "Multiple timers with same delay run in order."  
Explanation: "Preserve scheduling order for same-delay timers."

**P5** (lesson: microtasks)  
Code:
```js
console.log("start");
Promise.resolve().then(() => console.log("p1"));
console.log("end");
```
Expected:
- start
- end
- p1
Explanation: ".then() runs via microtask queue after current code finishes."

**P6** (lesson: microtasks)  
Code:
```js
console.log("start");
Promise.resolve()
  .then(() => {
    console.log("p1");
    return "x";
  })
  .then(() => console.log("p2"));
console.log("end");
```
Expected:
- start
- end
- p1
- p2
Explanation: "Chained .then handlers are queued and run asynchronously as microtasks."

**P7** (lesson: micro-vs-macro)  
Code:
```js
console.log("A");
setTimeout(() => console.log("T"), 0);
Promise.resolve().then(() => console.log("P"));
console.log("B");
```
Expected:
- A
- B
- P
- T
Explanation: "Microtasks (promise) run before tasks (timeout)."

**P8** (lesson: micro-vs-macro)  
Code:
```js
console.log("A");
setTimeout(() => {
  console.log("T1");
  Promise.resolve().then(() => console.log("P-in-T1"));
}, 0);

Promise.resolve().then(() => console.log("P1"));
console.log("B");
```
Expected:
- A
- B
- P1
- T1
- P-in-T1
Explanation: "After task T1 runs, its microtasks drain before next task."

**P9** (lesson: practice-pack)  
Code:
```js
console.log("S");
Promise.resolve().then(() => {
  console.log("P1");
  Promise.resolve().then(() => console.log("P2"));
});
setTimeout(() => console.log("T"), 0);
console.log("E");
```
Expected:
- S
- E
- P1
- P2
- T
Explanation: "Microtasks can enqueue more microtasks and they still run before moving to timers."

**P10** (lesson: practice-pack)  
Code:
```js
setTimeout(() => console.log("T"), 0);

Promise.resolve().then(() => {
  console.log("P1");
  setTimeout(() => console.log("T2"), 0);
});

console.log("S");
```
Expected:
- S
- P1
- T
- T2
Explanation: "P1 runs before timers; T2 is scheduled later, so it runs after earlier timer."

### 5.2 Quiz questions (Q1–Q5)

**Q1** (lesson: runtime-basics)  
Question: "When does a `Promise.then` callback run relative to the current synchronous script?"  
Options:
- A) Before the current script finishes  
- B) After the current script finishes, via the microtask queue  
- C) Only after `setTimeout(..., 0)`  
Correct: B  
Explanation: "Promise handlers are microtasks scheduled to run after the current synchronous code."

**Q2** (lesson: tasks-timers)  
Question: "What does `setTimeout(fn, 0)` guarantee?"  
Options:
- A) `fn` runs immediately after the current line  
- B) `fn` runs after at least 0ms, scheduled as a later task after the current script  
- C) `fn` runs before Promise microtasks  
Correct: B  
Explanation: "setTimeout schedules fn as a macrotask (task), not a microtask. It runs after the current script and after all microtasks."

**Q3** (lesson: microtasks)  
Question: "If a microtask schedules another microtask, when does the new microtask run?"  
Options:
- A) In the next tick after timers  
- B) Immediately, as part of draining the microtask queue before moving on  
- C) Only after a render  
Correct: B  
Explanation: "The microtask queue drains fully before the next task. Even newly queued microtasks run as part of the current drain."

**Q4** (lesson: micro-vs-macro)  
Question: "In the browser event loop model used in this course, which runs first after the current script finishes?"  
Options:
- A) One timer callback  
- B) All microtasks  
- C) A render always happens first  
Correct: B  
Explanation: "Microtasks (Promise.then, queueMicrotask) run before macrotasks (setTimeout, setInterval)."

**Q5** (lesson: practice-pack)  
Question: "Best method to predict output order?"  
Options:
- A) Guess and run it  
- B) Mark synchronous logs first, then microtasks, then timers/tasks  
- C) Assume timers always win  
Correct: B  
Explanation: "Systematic reasoning based on queues: current code → microtasks → timers. This repeats for each task."

### 5.3 Stepper scenarios (S1–S2)

**S1**: P7 scenario  
States (array):
1. Initial: CS=[], MT=[], TQ=["T"]
2. After sync code: CS=[], MT=["P"], TQ=["T"]
3. After microtasks drain: CS=[], MT=[], TQ=["T"]
4. Execute T: CS=[], MT=[], TQ=[]

**S2**: P9 scenario  
States:
1. Initial: CS=[], MT=[nested Promise chain], TQ=["T"]
2. After sync code & first microtask: CS=[], MT=[inner promise], TQ=["T"]
3. After all microtasks drain: CS=[], MT=[], TQ=["T"]
4. Execute T: CS=[], MT=[], TQ=[]

---

## 6) Pages, layouts, UI
- `src/layouts/BaseLayout.astro` with header/nav and good typography.
- Homepage shows lesson cards (shadcn Card), with completion badges and completion percent.
- Lesson page renders MDX content and embeds islands.

---

## 7) Output format (STRICT)
In your response, output:
1) file tree (ASCII)
2) full contents of every key file (configs, pages, layouts, store, components, task bank, scenarios, 5 MDX lessons)
3) README with:
   - install/run
   - how to add a lesson
   - how to add a task to the bank and embed it in MDX
   - how Zustand persistence works

No external APIs. No backend. Build must succeed.
