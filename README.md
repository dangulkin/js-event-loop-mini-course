# JS Event Loop Mini-Course (MVP)

A specialized interactive course to master the JavaScript Event Loop, Call Stack, Microtasks, and Macrotasks. Built with Astro, React, Tailwind, and Zustand.

## Features

- **Interactive Lessons**: 5 core lessons covering everything from synchronous code to complex nested promises/timers.
- **Visualizers**:
  - `EventLoopStepper`: Step-by-step visualization of the Call Stack, Microtask Queue, and Task Queue.
  - `JSSandbox`: Safe executed environment to run your own experiments.
- **Challenges**:
  - `PredictOutput`: Test your intuition by predicting console logs.
  - `Quiz`: Conceptual multiple-choice questions.
- **Persistence**: Progress is saved automatically to `localStorage`.
- **Modern UI**: Dark mode, glassmorphism, and responsive design.

## Installation & Run

1. **Clone the repository**

   ```bash
   git clone <repo-url>
   cd js-event-loop-mini-course
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:4321`

4. **Build for production**
   ```bash
   npm run build
   ```

## Development Guide

### Adding a New Lesson

1. Create a new MDX file in `src/content/lessons/`.
2. Add frontmatter:
   ```yaml
   ---
   title: 'New Lesson'
   description: 'Description...'
   order: 6
   slug: 'new-lesson'
   durationMinutes: 10
   ---
   ```
3. Import and use interactive components (`Quiz`, `PredictOutput`, etc.).

### Adding Tasks to the Bank

1. Open `src/data/taskBank.ts`.
2. Add a new entry to `PREDICT_TASKS` or `QUIZZES`.
   ```ts
   {
     id: "P11",
     lessonSlug: "new-lesson",
     code: "...",
     expectedOutput: ["..."],
     explanation: "..."
   }
   ```
3. Use `<PredictOutput id="P11" ... />` in your MDX file.

### State Management

State is handled by Zustand in `src/stores/courseStore.ts`. It uses `persist` middleware to save:

- Completed lessons
- Quiz results
- Prediction attempts
- Sandbox code snippets

Access it anywhere in React components:

```tsx
const { saveQuizResult } = useCourseStore();
```

## Tech Stack

- **Framework**: Astro 5 (Static Site Generation)
- **UI**: React 19, TailwindCSS, Framer Motion
- **State**: Zustand
- **Content**: MDX + Content Collections
