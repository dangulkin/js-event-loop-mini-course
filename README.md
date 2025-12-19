
# JS Event Loop Mini-Course

An interactive, static mini-course built with **Astro**, **React**, **Zustand**, and **Tailwind CSS**.

## Features
- **Static Site Generation (SSG)**: Fast and SEO-friendly.
- **Interactive Islands**: 
  - `Quiz`: Multiple-choice with instant feedback.
  - `PredictOutput`: Code challenge widget.
  - `JSSandbox`: Safe, client-side JS execution with console output.
  - `EventLoopStepper`: Visualizer for queue priorities.
- **Persistent Progress**: Saved to `localStorage` using Zustand.
- **MDX Powered**: Lessons are written in Markdown with embedded React components.

## Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run development server**:
    ```bash
    npm run dev
    ```

3.  **Build for production**:
    ```bash
    npm run build
    ```

## Adding a New Lesson

1.  Create a new `.mdx` file in `src/content/lessons/`.
2.  Add frontmatter:
    ```markdown
    ---
    title: "Lesson Title"
    description: "Brief summary"
    order: 4
    durationMinutes: 5
    ---
    ```
3.  Write your content using Markdown and import components like:
    ```tsx
    import { JSSandbox } from '../../components/course/JSSandbox';
    <JSSandbox lessonSlug="my-new-lesson" />
    ```

## Technology Stack
- **Framework**: Astro 4+
- **UI Library**: React 18
- **Styling**: Tailwind CSS + Custom shadcn-like components
- **State Management**: Zustand (with Persist middleware)
- **Content**: Astro Content Collections (MDX)
