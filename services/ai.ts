export type ParsedTask = {
  title: string;
  date: string | null;
  time: string | null;
  priority: 'low' | 'medium' | 'high';
};

export type SubTask = {
  title: string;
  date?: string | null;
  time?: string | null;
  priority?: 'low' | 'medium' | 'high';
  done?: boolean;
};

function normalizeSubtasks(aiTasks: any[], originalText: string): SubTask[] {
  return aiTasks.map((t: any) => {
    const title =
      t.title ||
      t.task ||
      t.name ||
      originalText;

    const rawDate =
      t.date ||
      t.due_date ||
      t.deadline ||
      null;

    const time = extractTimeFallback(rawDate || '') || null;

    const priority =
      (t.priority?.toLowerCase?.() as any) ||
      inferPriority(title);

    return {
      title: String(title),
      date: rawDate ?? null,
      time,
      priority,
      done: false,
    };
  });
}

// ✅ Normalize date like "today", "tomorrow"
function normalizeDate(dateStr: string | null): string | null {
  if (!dateStr) return null;

  const today = new Date();
  const lower = dateStr.toLowerCase().trim();

  if (lower.includes('today')) {
    return today.toISOString().split('T')[0];
  }

  if (lower.includes('tomorrow')) {
    const t = new Date();
    t.setDate(today.getDate() + 1);
    return t.toISOString().split('T')[0];
  }

  // Match formats like "30th March", "1 Jan", "12 march"
  const dm = dateStr.trim().match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)/);
  if (dm) {
    const day = parseInt(dm[1], 10);
    const monthName = dm[2].toLowerCase();
    const months: Record<string, number> = {
      january: 0,
      jan: 0,
      february: 1,
      feb: 1,
      march: 2,
      mar: 2,
      april: 3,
      apr: 3,
      may: 4,
      june: 5,
      jun: 5,
      july: 6,
      jul: 6,
      august: 7,
      aug: 7,
      september: 8,
      sep: 8,
      sept: 8,
      october: 9,
      oct: 9,
      november: 10,
      nov: 10,
      december: 11,
      dec: 11,
    };

    const mon = months[monthName];
    if (mon !== undefined) {
      const year = today.getFullYear();
      const d = new Date(year, mon, day);
      // If parsed month/day is already past this year and it's likely next year, keep current year for now.
      return d.toISOString().split('T')[0];
    }
  }

  return dateStr.trim();
}

// ✅ Extract time fallback (e.g., "4 pm")
function extractTimeFallback(text: string): string | null {
  const match = text.match(/(\d{1,2})\s?(am|pm)/i);

  if (!match) return null;

  let hour = parseInt(match[1]);
  const period = match[2].toLowerCase();

  if (period === 'pm' && hour !== 12) hour += 12;
  if (period === 'am' && hour === 12) hour = 0;

  return `${hour.toString().padStart(2, '0')}:00`;
}

// ✅ Extract date fallback
function extractDateFallback(text: string): string | null {
  const lower = text.toLowerCase();
  const today = new Date();

  if (lower.includes('today')) {
    return today.toISOString().split('T')[0];
  }

  if (lower.includes('tomorrow')) {
    const t = new Date();
    t.setDate(today.getDate() + 1);
    return t.toISOString().split('T')[0];
  }

  // Try to detect explicit day+month e.g. "30th March"
  const dm = text.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(January|Jan|February|Feb|March|Mar|April|Apr|May|June|Jun|July|Jul|August|Aug|September|Sept|Sep|October|Oct|November|Nov|December|Dec)/i);
  if (dm) {
    const day = parseInt(dm[1], 10);
    const monthName = dm[2].toLowerCase();
    const months: Record<string, number> = {
      january: 0,
      jan: 0,
      february: 1,
      feb: 1,
      march: 2,
      mar: 2,
      april: 3,
      apr: 3,
      may: 4,
      june: 5,
      jun: 5,
      july: 6,
      jul: 6,
      august: 7,
      aug: 7,
      september: 8,
      sep: 8,
      sept: 8,
      october: 9,
      oct: 9,
      november: 10,
      nov: 10,
      december: 11,
      dec: 11,
    };
    const mon = months[monthName];
    if (mon !== undefined) {
      const year = today.getFullYear();
      const d = new Date(year, mon, day);
      return d.toISOString().split('T')[0];
    }
  }

  return null;
}

// ✅ Infer priority fallback
function inferPriority(text: string): 'low' | 'medium' | 'high' {
  const t = text.toLowerCase();

  if (
    t.includes('urgent') ||
    t.includes('asap') ||
    t.includes('today') ||
    t.includes('deadline') ||
  t.includes('by') ||
  t.includes('before')
  ) {
    return 'high';
  }

  if (t.includes('later') || t.includes('sometime')) {
    return 'low';
  }

  return 'medium';
}

import Constants from 'expo-constants';

export async function parseTaskSentence(sentence: string): Promise<ParsedTask> {
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  // Try multiple locations for the key because Metro/Expo doesn't populate
  // process.env from a local .env automatically in all setups.
  const keyFromEnv = process.env.GROQ_API_KEY;
  const keyFromGlobal = (global as any).GROQ_API_KEY;
  // Expo stores runtime config in Constants.expoConfig?.extra or Constants.manifest?.extra
  const keyFromExpo = (Constants as any)?.expoConfig?.extra?.GROQ_API_KEY ?? (Constants as any)?.manifest?.extra?.GROQ_API_KEY;
  const key = keyFromEnv || keyFromGlobal || keyFromExpo;

  const fallback: ParsedTask = {
    title: sentence,
    date: extractDateFallback(sentence),
    time: extractTimeFallback(sentence),
    priority: inferPriority(sentence),
  };

  if (!key) {
    console.warn('❌ Missing GROQ API KEY. Checked process.env, global, and Expo Constants.expoConfig.extra.');
    return fallback;
  }

  const systemPrompt = `
Extract task details from the sentence and return ONLY a valid JSON object.

Schema:
{
  "title": "",
  "date": "",
  "time": "",
  "priority": ""
}

Rules:
- Always return valid JSON (no markdown)
- Extract time from phrases like "by 4 pm", "at 6", "before 9am"
- Convert:
  4 pm → 16:00
  9 am → 09:00
- Convert:
  today → today
  tomorrow → tomorrow
- Infer priority:
  high → urgent / today / deadline / "by"
  medium → normal tasks
  low → casual tasks
`;

  try {
    const body = {
      model: 'llama-3.3-70b-versatile',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: sentence },
      ],
    };

    console.log('📤 REQUEST BODY:', JSON.stringify(body, null, 2));

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    console.log('📥 FULL RESPONSE:', JSON.stringify(data, null, 2));

    const msg = data?.choices?.[0]?.message?.content;

    console.log('🧠 RAW MESSAGE:', msg);

    if (!msg) return fallback;

    let parsed: any;

    try {
      // ✅ Clean JSON (handles newline / formatting issues)
      const cleaned = msg.trim().replace(/```json|```/g, '');
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.warn('❌ JSON PARSE FAILED');
      return fallback;
    }

    console.log('✅ PARSED:', parsed);

    // ✅ Extract fields safely
    const title =
      typeof parsed.title === 'string' && parsed.title.trim()
        ? parsed.title.trim()
        : sentence;

    let rawDate =
      typeof parsed.date === 'string'
        ? parsed.date.trim()
        : null;

    let rawTime =
      typeof parsed.time === 'string'
        ? parsed.time.trim()
        : null;

    let priority: 'low' | 'medium' | 'high' =
      typeof parsed.priority === 'string'
        ? (parsed.priority.toLowerCase().trim() as any)
        : inferPriority(sentence);

    // ✅ Fallback if AI fails
    if (!rawTime) {
      rawTime = extractTimeFallback(sentence);
    }

    let finalDate = normalizeDate(rawDate);

    if (!finalDate) {
      finalDate = extractDateFallback(sentence);
    }

    console.log('🎯 FINAL:', {
      title,
      date: finalDate,
      time: rawTime,
      priority,
    });

    return {
      title,
      date: finalDate,
      time: rawTime,
      priority,
    };
  } catch (err) {
    console.warn('❌ ERROR:', err);
    return fallback;
  }
}

export async function breakdownTask(sentence: string): Promise<SubTask[]> {
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const key =
    process.env.GROQ_API_KEY ||
    (global as any).GROQ_API_KEY ||
    (Constants as any)?.expoConfig?.extra?.GROQ_API_KEY;

  if (!key) {
    console.warn('❌ Missing API key');
    return [];
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `
Break the task into small actionable subtasks.

Return JSON:
{
  "tasks": []
}
            `,
          },
          {
            role: 'user',
            content: sentence,
          },
        ],
      }),
    });

    const data = await res.json();
    const msg = data?.choices?.[0]?.message?.content;

    if (!msg) return [];

    let parsed: any;

    try {
      const cleaned = msg.trim().replace(/```json|```/g, '');
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.warn('❌ JSON parse failed');
      return [];
    }

    const rawTasks = parsed.tasks || [];

    // ✅ KEY FIX
    return normalizeSubtasks(rawTasks, sentence);

  } catch (err) {
    console.warn('❌ breakdownTask error:', err);
    return [];
  }
}

// Ask AI with a question and a list of tasks. The tasks param is expected to be
// an array of objects with { title, subtasks?: string[] } or similar. The function
// returns the assistant text reply (string). Uses same key resolution as other helpers.
export async function askAI(question: string, tasks: any[]): Promise<string> {
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const key =
    process.env.GROQ_API_KEY ||
    (global as any).GROQ_API_KEY ||
    (Constants as any)?.expoConfig?.extra?.GROQ_API_KEY;

  if (!key) {
    console.warn('❌ Missing GROQ API KEY for askAI');
    return 'AI key missing';
  }

  try {
    const tasksSummary = tasks.map((t) => ({
      title: t.title,
      subtasks: (t.subtasks || []).map((s: any) => (typeof s === 'string' ? s : s.title)),
    }));

    const userContent = `
    You are a smart productivity assistant like Notion AI.

    You will get:
    - A list of user tasks
    - A question

    Your job:
    - Answer clearly and concisely
    - If tasks are relevant → use them
    - If no tasks match → still give helpful advice
    - If user asks "what should I do today" → prioritize high priority tasks
    - If nothing exists → suggest general productivity tips

    Tasks:
    ${JSON.stringify(tasksSummary)}

    Question:
    ${question}
    `;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'You are a productivity assistant. Help user manage tasks.' },
          { role: 'user', content: userContent },
        ],
      }),
    });

    const data = await res.json();
    const msg = data?.choices?.[0]?.message?.content;
    if (typeof msg === 'string') return msg;
    return JSON.stringify(data);
  } catch (err) {
    console.warn('askAI error', err);
    return 'Error contacting AI';
  }
}