# Todo — Expo + Firebase + LLM assistant

This repository contains a small Expo (React Native) todo app with Firebase Auth/Firestore and a built-in chat assistant powered by an LLM (Groq / Llama).

Features

- Email/password sign up and signin (stores user profile in Firestore)
- Per-user tasks stored in Firestore; tasks can contain nested subtasks (no separate subtask documents)
- Natural-language task creation (send a sentence to the AI to extract title/date/time/priority)
- AI "Breakdown": expand a main task into subtasks stored inside the parent task document
- Assistant tab: ask questions about your current tasks/subtasks (only titles are sent to the model)

Quick setup

1. Install dependencies

   ```bash
   npm install
   ```

2. Add environment variables (used at runtime by Expo)

   - Create a `.env` file at the project root and set:

     ```
     GROQ_API_KEY=your_groq_api_key_here
     GROQ_API_URL=https://api.groq.com
     ```

3. Start the dev server

   ```bash
   npx expo start
   ```

Notes for developers

- Code lives in the `app/` directory (expo-router file-based routes).
- Firebase is initialized in `firebaseConfig.ts` — update it with your Firebase project config if needed.
- Tasks service: `services/tasks.ts` provides `createTask`, `addSubtasks`, `toggleSubtask`, `subscribeToTasks`, and more. Subtasks are stored in the `subtasks` array inside each task document.
- AI helpers: `services/ai.ts` provides `parseTaskSentence`, `breakdownTask`, and `askAI`.
- Assistant UI: `app/(app)/assistant.tsx` sends a compact context (task titles + subtask titles) and the user's question to `askAI` and displays the reply.

Security and notes

- Do not commit secrets. Keep `.env` out of version control.
- For testing without a real API key, `services/ai.ts` functions include local fallbacks for parsing and will warn if the key is missing.

Suggested next steps

- Add integration tests around the tasks service and the assistant prompt format.
- Improve assistant prompt engineering to format answers (bullets, JSON, or suggested next actions).

---

Small, focused README to get contributors started. See `app/` and `services/` for the implementation.
