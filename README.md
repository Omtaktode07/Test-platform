# Online Assessment Platform (React + Redux Toolkit + Tailwind CSS)

A frontend prototype inspired by the supplied assessment screenshots.

## Features
- Candidate ID and password login screen (demo-only; accepts any non-empty credentials)
- Camera permission request and fullscreen activation before the test
- MCQ assessment layout with a right-side question palette
- Redux Toolkit state for answers, visited questions, review flags, timer and result
- Countdown timer (45 minutes), auto-submit at zero
- Previous, Save & Next, Clear Response, Mark for Review & Next
- Submit confirmation and result summary
- Built-in calculator, instructions and question-paper modal

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (normally http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Project structure
```text
src/
  app/store.js
  components/
    Calculator.jsx
    Modal.jsx
    QuestionPalette.jsx
    QuestionPanel.jsx
  features/assessment/
    assessmentSlice.js
    questions.js
  App.jsx
  index.css
  main.jsx
```

## Important production notes
This is a frontend-only demo. Before using it for a real exam:
1. Replace demo login with backend authentication and secure session handling.
2. Fetch exam configuration and questions from the server.
3. Store answers server-side and validate submissions on the backend.
4. Use server-authoritative timing; a browser timer can be manipulated.
5. Add appropriate consent, privacy notice, retention policy and secure proctoring design for camera use.
6. Enforce exam access and attempt rules on the backend, not only in React.
7. Camera/fullscreen APIs generally require HTTPS (localhost is allowed for development) and explicit user interaction.
