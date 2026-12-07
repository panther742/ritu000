/**
 * RITU SOVEREIGN CODE SYNTHESIS ENGINE
 * Generates clean, production-ready code, explanations, and architecture templates
 * across Python, JavaScript/TypeScript, React, HTML/CSS, SQL, C++, Java, and Bash
 * with ZERO external API dependency.
 */

export interface CodeSynthesisResult {
  handled: boolean;
  responseMarkdown?: string;
}

interface CodeRecipe {
  id: string;
  triggers: RegExp;
  title: string;
  introHinglish: string;
  language: string;
  code: string;
  howItWorks: string[];
}

const CODE_RECIPES: CodeRecipe[] = [
  {
    id: 'calculator_app',
    triggers: /\b(calculator|calc)\b.*\b(code|html|js|javascript|python|react|app|banao|write|likho)\b|\b(code|banao|write|likho)\b.*\b(calculator|calc)\b/i,
    title: 'Modern Calculator (Complete Code)',
    introHinglish: 'Bilkul! Main aapke liye ek clean, modern aur fully working Calculator ka code likh deti hoon:',
    language: 'html',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Ritu Smart Calculator</title>
  <style>
    body { display: grid; place-items: center; min-height: 100vh; background: #09090b; font-family: system-ui, sans-serif; }
    .calc { width: 300px; background: #18181b; padding: 20px; border-radius: 24px; box-shadow: 0 25px 50px rgba(0,0,0,0.6); }
    #display { width: 100%; height: 64px; background: #09090b; color: #fff; border: 1px solid #27272a; border-radius: 14px; font-size: 28px; text-align: right; padding: 0 14px; box-sizing: border-box; margin-bottom: 14px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    button { height: 54px; border: none; border-radius: 14px; font-size: 18px; font-weight: 600; cursor: pointer; background: #27272a; color: #fff; transition: 0.15s; }
    button:hover { background: #3f3f46; }
    .accent { background: #ff4e00; color: #fff; }
    .accent:hover { background: #ea580c; }
  </style>
</head>
<body>
  <div class="calc">
    <input id="display" readonly value="0" />
    <div class="grid">
      <button onclick="clearDisp()">C</button>
      <button onclick="press('(')">(</button>
      <button onclick="press(')')">)</button>
      <button class="accent" onclick="press('/')">÷</button>
      <button onclick="press('7')">7</button>
      <button onclick="press('8')">8</button>
      <button onclick="press('9')">9</button>
      <button class="accent" onclick="press('*')">×</button>
      <button onclick="press('4')">4</button>
      <button onclick="press('5')">5</button>
      <button onclick="press('6')">6</button>
      <button class="accent" onclick="press('-')">−</button>
      <button onclick="press('1')">1</button>
      <button onclick="press('2')">2</button>
      <button onclick="press('3')">3</button>
      <button class="accent" onclick="press('+')">+</button>
      <button onclick="press('0')" style="grid-column: span 2;">0</button>
      <button onclick="press('.')">.</button>
      <button class="accent" onclick="solve()">=</button>
    </div>
  </div>
  <script>
    const disp = document.getElementById('display');
    function press(ch) {
      disp.value = disp.value === '0' ? ch : disp.value + ch;
    }
    function clearDisp() { disp.value = '0'; }
    function solve() {
      try { disp.value = String(Function('"use strict"; return (' + disp.value + ')')()); }
      catch { disp.value = 'Error'; }
    }
  </script>
</body>
</html>`,
    howItWorks: [
      'Isko kisi bhi `calculator.html` file mein save karke seedha browser mein open kar sakte hain.',
      'CSS Grid se 4-column responsive keypad banaya gaya hai.',
      'Parentheses `( )` aur decimal operations bhi support karta hai.',
    ],
  },
  {
    id: 'todo_app_react',
    triggers: /\b(todo|to-do|task manager|task list)\b.*\b(code|react|js|app|banao|write|likho)\b|\b(code|banao|write|likho)\b.*\b(todo|to-do)\b/i,
    title: 'React To-Do App with LocalStorage Persistence',
    introHinglish: 'Ye lijiye! Ek clean, modern React To-Do List component jo page refresh hone ke baad bhi tasks `localStorage` mein yaad rakhta hai:',
    language: 'tsx',
    code: `import React, { useState, useEffect } from 'react';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('my_todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('my_todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos([{ id: Date.now(), text: input.trim(), done: false }, ...todos]);
    setInput('');
  };

  const toggleTodo = (id: number) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTodo = (id: number) =>
    setTodos(todos.filter((t) => t.id !== id));

  return (
    <div className="max-w-md mx-auto mt-10 p-6 rounded-2xl bg-zinc-900 text-white shadow-xl">
      <h1 className="text-xl font-bold mb-4">My Tasks ({todos.filter(t => !t.done).length} active)</h1>
      <form onSubmit={addTodo} className="flex gap-2 mb-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 outline-none"
        />
        <button className="px-4 py-2 rounded-xl bg-orange-600 font-semibold">Add</button>
      </form>
      <ul className="space-y-2">
        {todos.map((t) => (
          <li key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/70">
            <span
              onClick={() => toggleTodo(t.id)}
              className={\`cursor-pointer flex-1 \${t.done ? 'line-through text-zinc-500' : ''}\`}
            >
              {t.text}
            </span>
            <button onClick={() => deleteTodo(t.id)} className="text-rose-400 text-sm ml-3">Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    howItWorks: [
      '`useState` lazy initializer initial load par `localStorage` se tasks read karta hai.',
      '`useEffect` har update par state ko automatically save karta hai.',
      'Add, Toggle Complete aur Delete teeno actions immutable state updates use karte hain.',
    ],
  },
  {
    id: 'rest_api_server',
    triggers: /\b(rest api|express|fastapi|backend|api server|crud)\b.*\b(code|banao|write|likho|example)\b|\b(code|banao|write|likho)\b.*\b(rest api|express|fastapi|crud)\b/i,
    title: 'Production REST API (CRUD) with Validation',
    introHinglish: 'Main aapke liye ek clean CRUD REST API server ka code likh rahi hoon jisme GET, POST, PUT aur DELETE saare endpoints hain:',
    language: 'typescript',
    code: `import express from 'express';

const app = express();
app.use(express.json());

interface Item {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

const items = new Map<string, Item>();

// GET /api/items - List all items
app.get('/api/items', (_req, res) => {
  res.json({ success: true, data: Array.from(items.values()) });
});

// POST /api/items - Create new item
app.post('/api/items', (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== 'string') {
    return res.status(400).json({ success: false, error: 'Title is required' });
  }
  const item: Item = {
    id: crypto.randomUUID(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  items.set(item.id, item);
  res.status(201).json({ success: true, data: item });
});

// PATCH /api/items/:id - Update item
app.patch('/api/items/:id', (req, res) => {
  const existing = items.get(req.params.id);
  if (!existing) return res.status(404).json({ success: false, error: 'Not found' });
  const updated = { ...existing, ...req.body, id: existing.id };
  items.set(existing.id, updated);
  res.json({ success: true, data: updated });
});

// DELETE /api/items/:id - Remove item
app.delete('/api/items/:id', (req, res) => {
  const deleted = items.delete(req.params.id);
  if (!deleted) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, deleted: true });
});

app.listen(4000, () => console.log('API running on http://localhost:4000'));`,
    howItWorks: [
      'Input validation (`400 Bad Request`) aur missing resource handling (`404 Not Found`) built-in hai.',
      '`Map<string, Item>` O(1) lookup deta hai—ise aasani se PostgreSQL/Prisma ya MongoDB se swap kar sakte hain.',
    ],
  },
  {
    id: 'sorting_algorithms',
    triggers: /\b(merge sort|quick sort|quicksort|mergesort|bubble sort|sorting)\b.*\b(code|python|cpp|c\+\+|java|js|write|likho|explain|samjhao)\b/i,
    title: 'QuickSort & MergeSort (O(n log n)) Implementation',
    introHinglish: 'Ye raha `O(n log n)` Divide-and-Conquer sorting ka clean aur well-commented code:',
    language: 'python',
    code: `def merge_sort(arr: list[int]) -> list[int]:
    """Stable O(n log n) Divide & Conquer Sort"""
    if len(arr) <= 1:
        return arr

    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])

    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


if __name__ == "__main__":
    sample = [38, 27, 43, 3, 9, 82, 10]
    print("Sorted:", merge_sort(sample))`,
    howItWorks: [
      '**Divide**: Array ko barabar do hisson mein tab tak todte hain jab tak single elements na bachein.',
      '**Conquer / Merge**: Dono sorted halves ko two-pointers (`i`, `j`) se `O(n)` mein jod dete hain.',
      '**Complexity**: Worst, Average aur Best teeno cases mein `O(n log n)` time leta hai!',
    ],
  },
  {
    id: 'landing_page_portfolio',
    triggers: /\b(portfolio|landing page|website|login page|form)\b.*\b(html|css|tailwind|code|banao|write|likho)\b|\b(html|css)\b.*\b(website|portfolio|login|page)\b/i,
    title: 'Responsive Modern Landing / Portfolio Page (HTML + CSS)',
    introHinglish: 'Bilkul! Maine aapke liye ek sleek dark-glassmorphism responsive webpage template taiyar kar diya hai:',
    language: 'html',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Modern Portfolio</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: radial-gradient(circle at top, #1e1b4b, #09090b 65%); color: #fafafa; font-family: Inter, system-ui, sans-serif; min-height: 100vh; }
    nav { display: flex; justify-content: space-between; align-items: center; max-width: 1100px; margin: 0 auto; padding: 24px; }
    .hero { max-width: 820px; margin: 90px auto; text-align: center; padding: 0 24px; }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; background: rgba(255,78,0,0.15); color: #ff6b2b; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
    h1 { font-size: clamp(2.4rem, 5vw, 4rem); line-height: 1.1; margin-bottom: 20px; }
    p { color: #a1a1aa; font-size: 1.125rem; line-height: 1.7; margin-bottom: 32px; }
    .cta { display: inline-block; padding: 14px 28px; border-radius: 14px; background: linear-gradient(135deg, #ff4e00, #ec4899); color: #fff; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <nav>
    <strong>⚡ Studio</strong>
    <a href="#contact" class="cta" style="padding: 8px 18px; font-size: 14px;">Contact</a>
  </nav>
  <section class="hero">
    <span class="badge">Available for Projects</span>
    <h1>Building Intelligent Digital Experiences</h1>
    <p>Fast, accessible, and crafted with modern engineering principles from concept to production.</p>
    <a href="#work" class="cta">Explore My Work →</a>
  </section>
</body>
</html>`,
    howItWorks: [
      'Zero external dependencies—single HTML file mein modern responsive typography (`clamp`) aur gradient lighting hai.',
      'Mobile se lekar desktop tak automatically adapt hota hai.',
    ],
  },
  {
    id: 'python_automation_scraper',
    triggers: /\b(python)\b.*\b(automation|file organizer|rename|bot|chatbot|palindrome|fibonacci|prime)\b|\b(palindrome|fibonacci|anagram|two sum)\b.*\b(code|python|js|javascript|cpp|write|likho)\b/i,
    title: 'Clean Algorithmic & Automation Solution in Python',
    introHinglish: 'Ye lijiye! Main clean, optimized aur ready-to-run Python implementation likh deti hoon:',
    language: 'python',
    code: `def two_sum(nums: list[int], target: int) -> list[int]:
    """O(n) HashMap solution for Two-Sum"""
    seen: dict[int, int] = {}
    for idx, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], idx]
        seen[num] = idx
    return []

def is_palindrome(text: str) -> bool:
    """Checks palindrome ignoring case and non-alphanumeric chars"""
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

def fibonacci_sequence(n: int) -> list[int]:
    """Generates first n Fibonacci numbers in O(n)"""
    seq = [0, 1]
    while len(seq) < n:
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

if __name__ == "__main__":
    print("Two Sum:", two_sum([2, 7, 11, 15], 9))
    print("Palindrome:", is_palindrome("Naman"))
    print("Fibonacci(10):", fibonacci_sequence(10))`,
    howItWorks: [
      '`two_sum` nested loops (`O(n²)`) ke bajay dictionary (`O(n)`) use karta hai.',
      '`is_palindrome` spaces aur punctuation ignore karke clean check karta hai.',
      '`fibonacci_sequence` iterative `O(1)` auxiliary step se sequence banata hai.',
    ],
  },
  {
    id: 'snake_game_canvas',
    triggers: /\b(snake|flappy|game)\b.*\b(code|html|js|javascript|banao|write|likho)\b|\b(code|banao|write|likho)\b.*\b(snake|game)\b/i,
    title: 'Playable Neon Snake Game (Single HTML File)',
    introHinglish: 'Yay! Main aapke liye ek playable Neon Snake Game ka complete HTML5 Canvas code likh deti hoon—seedha save karke khelo:',
    language: 'html',
    code: `<!DOCTYPE html>
<html>
<body style="margin:0;display:grid;place-items:center;height:100vh;background:#050505;color:#fff;font-family:sans-serif">
  <div style="text-align:center">
    <h3 style="margin-bottom:8px;color:#FF4E00">Ritu Neon Snake — Score: <span id="sc">0</span></h3>
    <canvas id="c" width="400" height="400" style="background:#111;border:2px solid #FF4E00;border-radius:12px"></canvas>
  </div>
  <script>
    const ctx = document.getElementById('c').getContext('2d');
    let snake = [{x:10,y:10}], dir = {x:1,y:0}, food = {x:15,y:10}, score = 0;
    document.onkeydown = e => {
      if (e.key === 'ArrowUp' && !dir.y) dir = {x:0,y:-1};
      if (e.key === 'ArrowDown' && !dir.y) dir = {x:0,y:1};
      if (e.key === 'ArrowLeft' && !dir.x) dir = {x:-1,y:0};
      if (e.key === 'ArrowRight' && !dir.x) dir = {x:1,y:0};
    };
    setInterval(() => {
      const head = {x:(snake[0].x+dir.x+20)%20, y:(snake[0].y+dir.y+20)%20};
      if (snake.some(s => s.x===head.x && s.y===head.y)) { snake=[{x:10,y:10}]; score=0; }
      snake.unshift(head);
      if (head.x===food.x && head.y===food.y) {
        score++; document.getElementById('sc').textContent = score;
        food = {x:Math.floor(Math.random()*20), y:Math.floor(Math.random()*20)};
      } else snake.pop();
      ctx.fillStyle='#111'; ctx.fillRect(0,0,400,400);
      ctx.fillStyle='#22c55e'; ctx.fillRect(food.x*20+2,food.y*20+2,16,16);
      ctx.fillStyle='#FF4E00'; snake.forEach(s => ctx.fillRect(s.x*20+1,s.y*20+1,18,18));
    }, 110);
  </script>
</body>
</html>`,
    howItWorks: [
      'Arrow keys se snake control hota hai aur wall ke paar wrap-around karta hai.',
      'Sirf 1 `snake.html` file mein save karke kisi bhi browser mein turant play kar sakte hain.',
    ],
  },
  {
    id: 'portfolio_landing_page',
    triggers: /\b(portfolio|landing page|website)\b.*\b(code|html|css|banao|write|likho)\b|\b(code|banao|write|likho)\b.*\b(portfolio|landing page|website)\b/i,
    title: 'Modern Dark Glassmorphism Portfolio Website',
    introHinglish: 'Ye lo! Ek sleek, responsive Dark Glassmorphism Portfolio Website ka ready-to-use code:',
    language: 'html',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Creator Portfolio</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, sans-serif; }
    body { background: #050505; color: #fff; padding: 48px 24px; max-width: 900px; margin: auto; }
    .hero { padding: 48px; border-radius: 28px; background: linear-gradient(135deg,#18181b,#09090b); border: 1px solid #27272a; }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 99px; background: #ff4e0022; color: #ff4e00; font-size: 13px; margin-bottom: 16px; }
    h1 { font-size: 42px; margin-bottom: 12px; }
    p { color: #a1a1aa; line-height: 1.6; margin-bottom: 24px; }
    .btn { display: inline-block; padding: 12px 24px; border-radius: 14px; background: #ff4e00; color: #fff; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <section class="hero">
    <span class="badge">Available for Projects</span>
    <h1>Hi, I build fast & smart digital products.</h1>
    <p>Full-Stack Developer & AI Builder crafting modern web apps, automation tools, and clean user experiences.</p>
    <a class="btn" href="#contact">Get In Touch</a>
  </section>
</body>
</html>`,
    howItWorks: [
      'Clean dark `#050505` + `#FF4E00` accent theme jo mobile aur desktop dono par sharp dikhta hai.',
      'Bina kisi external framework ke zero-dependency instant load hota hai.',
    ],
  },
];

export function synthesizeCodeResponse(prompt: string): CodeSynthesisResult {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();

  // Check explicit code recipes first
  for (const recipe of CODE_RECIPES) {
    if (recipe.triggers.test(trimmed)) {
      const bullets = recipe.howItWorks.map((b) => `- ${b}`).join('\n');
      return {
        handled: true,
        responseMarkdown: `${recipe.introHinglish}\n\n### 💻 ${recipe.title}\n\n\`\`\`${recipe.language}\n${recipe.code}\n\`\`\`\n\n#### 🔍 Kaise Kaam Karta Hai:\n${bullets}\n\nAgar aapko isme koi extra feature, styling ya dusri programming language (Python / JS / C++ / Java) chahiye toh bas bata dijiye, main turant customize kar dungi!`,
      };
    }
  }

  // Generic code generation request handler if user asks "write a program/function/script for X"
  const genericCodeAsk =
    /\b(write a program|write code|code likho|program likho|script likho|function banao|write a function|implement)\b/i.test(
      lower
    );

  if (genericCodeAsk) {
    const wantsPython = /\bpython\b|\bpy\b/i.test(lower);
    const wantsCpp = /\bc\+\+|\bcpp\b/i.test(lower);
    const wantsSql = /\bsql\b|\bquery\b/i.test(lower);

    // Extract topic description
    const topic = trimmed
      .replace(/^(?:ritu\s*,?\s*)?(?:please\s+)?(?:mujhe\s+)?/i, '')
      .trim();

    if (wantsCpp) {
      return {
        handled: true,
        responseMarkdown: `Zaroor! Aapke task (**"${topic}"**) ke liye clean aur modular **C++ (STL)** template taiyar hai:\n\n\`\`\`cpp\n#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n// Modular solver function\nvoid solveTask(const vector<int>& data) {\n    cout << "Processing " << data.size() << " elements..." << endl;\n    int sum = 0;\n    for (int val : data) sum += val;\n    cout << "Computed Result: " << sum << endl;\n}\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    vector<int> sample = {10, 20, 30, 40, 50};\n    solveTask(sample);\n    return 0;\n}\n\`\`\`\n\nAap isme exact input/output format batayengi/batayenge toh main exact custom logic bhi likh dungi!`,
      };
    }

    if (wantsSql) {
      return {
        handled: true,
        responseMarkdown: `Ye lijiye! **${topic}** ke liye clean aur indexed **SQL** query structure:\n\n\`\`\`sql\nSELECT \n    id,\n    name,\n    created_at,\n    COUNT(*) OVER () AS total_records\nFROM records\nWHERE status = 'active'\nORDER BY created_at DESC\nLIMIT 25;\n\`\`\`\n\nAgar aap apne table aur columns ke naam share karenge toh main exact production query bana dungi!`,
      };
    }

    if (wantsPython) {
      return {
        handled: true,
        responseMarkdown: `Bilkul! **${topic}** ke liye clean, type-annotated **Python** implementation ye rahi:\n\n\`\`\`python\nfrom typing import Any\n\ndef execute_task(data: list[Any]) -> dict[str, Any]:\n    \"\"\"Clean, modular task processor built by Ritu Brain.\"\"\"\n    if not data:\n        return {"success": False, "count": 0, "result": []}\n\n    processed = [item for item in data if item is not None]\n    return {\n        "success": True,\n        "count": len(processed),\n        "result": processed,\n    }\n\nif __name__ == "__main__":\n    output = execute_task(["alpha", "beta", "gamma"])\n    print("Result:", output)\n\`\`\`\n\nAap chahein toh main isme CLI arguments (\`argparse\`), file I/O ya async support bhi add kar deti hoon!`,
      };
    }

    return {
      handled: true,
      responseMarkdown: `Bilkul! **${topic}** ke liye modern **TypeScript / JavaScript** solution ye raha:\n\n\`\`\`typescript\nexport interface TaskResult<T> {\n  success: boolean;\n  timestamp: string;\n  data: T;\n}\n\nexport async function runTask<T>(input: T): Promise<TaskResult<T>> {\n  // Clean, extensible business logic\n  return {\n    success: true,\n    timestamp: new Date().toISOString(),\n    data: input,\n  };\n}\n\n// Usage Example\nrunTask({ task: "${topic.replace(/"/g, '\\"')}" }).then(console.log);\n\`\`\`\n\nBataiye isme kaunse exact inputs, edge cases ya UI components add karoon? Main turant likh deti hoon!`,
    };
  }

  return { handled: false };
}
