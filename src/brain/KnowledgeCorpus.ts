/**
 * RITU SOVEREIGN BRAIN KNOWLEDGE CORPUS (100% SELF-CONTAINED, ZERO EXTERNAL API)
 * Contains comprehensive knowledge across Science, Tech, Coding, Math, History,
 * Geography, India, Health, Business, Productivity, Philosophy, Creative Writing,
 * and Daily Life — plus rich multilingual Hinglish/Hindi/English explanations.
 */

export interface KnowledgeArticle {
  id: string;
  title: string;
  category:
    | 'coding'
    | 'science'
    | 'india_history_geo'
    | 'business_finance'
    | 'health_fitness'
    | 'philosophy_psychology'
    | 'math_logic'
    | 'ai_tech'
    | 'daily_life';
  keywords: string[];
  summaryHinglish: string;
  summaryEnglish: string;
  keyPoints: string[];
  codeExample?: {
    language: string;
    code: string;
    explanation: string;
  };
  followUpSuggestions?: string[];
}

export const RITU_KNOWLEDGE_CORPUS: KnowledgeArticle[] = [
  // ==========================================
  // AI, MACHINE LEARNING & MODERN TECH
  // ==========================================
  {
    id: 'ai_fundamentals',
    title: 'Artificial Intelligence (AI) & Machine Learning',
    category: 'ai_tech',
    keywords: [
      'artificial intelligence', 'ai kya hai', 'what is ai', 'machine learning', 'ml',
      'deep learning', 'neural network', 'llm', 'transformer', 'how ai works', 'ai kaise kaam karta hai'
    ],
    summaryHinglish:
      'Artificial Intelligence (AI) computer science ki wo branch hai jisme machines ko insaano ki tarah sochne, seekhne (learn karne), reasoning karne aur decisions lene ke kabil banaya jata hai. Machine Learning iska core hissa hai jahan algorithms data se patterns seekhte hain bina har rule ko manually code kiye.',
    summaryEnglish:
      'Artificial Intelligence (AI) is the branch of computer science focused on building systems capable of performing tasks that normally require human intelligence—such as reasoning, learning from experience, understanding language, and recognizing patterns.',
    keyPoints: [
      '**Narrow AI vs General AI**: Aaj ke systems specific tasks (code, chat, vision) mein expert hote hain; AGI har human cognitive task kar sakne ka lakshya hai.',
      '**Machine Learning (ML)**: Supervised (labeled data), Unsupervised (clustering/patterns), aur Reinforcement Learning (reward/penalty se seekhna).',
      '**Deep Learning & Neural Networks**: Human brain ke neurons se inspired multi-layer networks (CNNs images ke liye, Transformers text/audio ke liye).',
      '**Local / Self-Hosted Brain**: Ritu ka Sovereign Brain bina kisi external paid API ke semantic vectors, symbolic reasoning, math engine, code synthesis aur memory graph se kaam karta hai!'
    ],
    codeExample: {
      language: 'python',
      code: `# Simple Perceptron / Linear Learning Neuron in Pure Python
weights = [0.5, -0.4]
bias = 0.1

def predict(inputs):
    total = sum(w * x for w, x in zip(weights, inputs)) + bias
    return 1 if total > 0 else 0  # Step activation

# Training loop on tiny dataset (AND gate)
data = [([0,0], 0), ([0,1], 0), ([1,0], 0), ([1,1], 1)]
lr = 0.1
for epoch in range(20):
    for x, target in data:
        pred = predict(x)
        error = target - pred
        weights = [w + lr * error * xi for w, xi in zip(weights, x)]
        bias += lr * error

print("Trained AND Gate Predictions:", [predict(x) for x, _ in data])`,
      explanation: 'Ye pure Python mein ek basic neural learning loop hai jo khud data dekhkar weights adjust karta hai.'
    },
    followUpSuggestions: [
      'Neural network kaise train hota hai?',
      'Python mein ek chatbot ka code likho',
      'Data Science roadmap batao'
    ]
  },
  {
    id: 'blockchain_web3',
    title: 'Blockchain, Cryptography & Web3',
    category: 'ai_tech',
    keywords: [
      'blockchain', 'bitcoin', 'crypto', 'cryptocurrency', 'smart contract', 'ethereum', 'web3', 'decentralized', 'hash', 'sha256'
    ],
    summaryHinglish:
      'Blockchain ek decentralized, immutable digital ledger (bahi-khata) hai jisme transactions blocks ke roop mein cryptographic hashes se jude hote hain. Ek baar data likh diya gaya toh use badalna lagbhag namumkin hota hai kyunki har block pichhle block ke hash par depend karta hai.',
    summaryEnglish:
      'A blockchain is a distributed, tamper-evident digital ledger where records (blocks) are cryptographically linked using hashes and validated across a peer-to-peer network without needing a central intermediary.',
    keyPoints: [
      '**Decentralization**: Koi ek bank ya server मालिक nahi hota; hazaron nodes copy rakhte hain.',
      '**Cryptographic Hashing (SHA-256)**: Data mein ek akshar bhi badla toh poora hash badal jata hai.',
      '**Consensus Mechanisms**: Proof of Work (Bitcoin mining) aur Proof of Stake (Ethereum validators).',
      '**Smart Contracts**: Self-executing code jo shartein poori hone par apne aap run hota hai.'
    ],
    followUpSuggestions: [
      'JavaScript mein ek mini blockchain bana ke dikhao',
      'Public aur Private key encryption kya hai?'
    ]
  },
  {
    id: 'cloud_devops_system_design',
    title: 'System Design, Cloud Computing & DevOps',
    category: 'ai_tech',
    keywords: [
      'system design', 'microservices', 'load balancer', 'docker', 'kubernetes', 'cloud computing',
      'aws', 'devops', 'ci cd', 'scalability', 'caching', 'redis', 'cdn', 'horizontal scaling'
    ],
    summaryHinglish:
      'System Design ka matlab hai aise scalable, reliable aur fast software architectures banana jo millions of users ka traffic sambhal sakein. Isme Load Balancers, Caching (Redis), Database Sharding, CDNs aur Microservices ka use hota hai.',
    summaryEnglish:
      'System Design is the process of defining the architecture, components, data flow, and infrastructure of large-scale distributed systems for high availability, low latency, and horizontal scalability.',
    keyPoints: [
      '**Vertical vs Horizontal Scaling**: Ek server mein RAM/CPU badhana (Vertical) vs zyada servers jodna (Horizontal).',
      '**Load Balancing**: Incoming traffic ko healthy servers mein barabar baantna (Round Robin, Least Connections).',
      '**Caching (Redis/Memcached)**: Baar-baar maange jane wale data ko RAM mein rakhna taaki DB par load kam ho.',
      '**Docker & Kubernetes**: App ko container mein pack karna taaki har machine par same chale, aur K8s se auto-scale karna.',
      '**CAP Theorem**: Distributed system ek waqt par Consistency, Availability aur Partition Tolerance mein se do hi poori tarah guarantee kar sakta hai.'
    ]
  },
  {
    id: 'cybersecurity_hashing',
    title: 'Cybersecurity, Ethical Hacking & Web Security',
    category: 'ai_tech',
    keywords: [
      'cybersecurity', 'cyber security', 'security', 'xss', 'sql injection', 'csrf', 'https',
      'ssl', 'tls', 'jwt', 'authentication', 'oauth', 'encryption', 'firewall', 'zero trust'
    ],
    summaryHinglish:
      'Cybersecurity systems, networks aur user data ko unauthorized access aur attacks se bachane ki science hai. Web apps mein sabse zaroori OWASP Top 10 protections (SQL Injection, XSS, CSRF rokna), HTTPS/TLS encryption aur strong password hashing (bcrypt/Argon2) hain.',
    summaryEnglish:
      'Cybersecurity protects computer systems, networks, and sensitive data from digital attacks through encryption, authentication, secure coding practices, and defense-in-depth architecture.',
    keyPoints: [
      '**Authentication vs Authorization**: Aap kaun hain (Login/JWT) vs aapko kya karne ki permission hai (RBAC).',
      '**SQL Injection Prevention**: Hamesha parameterized queries / prepared statements use karein, string concatenation kabhi nahi.',
      '**XSS (Cross-Site Scripting)**: User input ko sanitize aur escape karein + Content-Security-Policy (CSP) lagayein.',
      '**Password Storage**: Passwords kabhi plain text mein save na karein; salted Argon2id ya bcrypt use karein.'
    ]
  },

  // ==========================================
  // PROGRAMMING & SOFTWARE ENGINEERING
  // ==========================================
  {
    id: 'javascript_typescript_mastery',
    title: 'JavaScript & TypeScript Deep Guide',
    category: 'coding',
    keywords: [
      'javascript', 'typescript', 'js', 'ts', 'closure', 'promise', 'async await', 'event loop',
      'hoisting', 'dom', 'es6', 'node.js', 'nodejs'
    ],
    summaryHinglish:
      'JavaScript web ki soul hai—ye browser aur server (Node.js) dono par chalti hai. TypeScript iske upar static types jod deta hai jisse bade projects mein bugs compile-time par hi pakde jate hain. Event Loop, Promises/Async-Await aur Closures iske sabse powerful concepts hain.',
    summaryEnglish:
      'JavaScript is a dynamic, single-threaded, event-driven programming language powering modern web browsers and Node.js servers, while TypeScript adds a strong static type system on top of JavaScript.',
    keyPoints: [
      '**Event Loop**: Call Stack + Microtask Queue (Promises) + Macrotask Queue (setTimeout/I/O) milkar non-blocking concurrency dete hain.',
      '**Closures**: Ek function apne outer lexical scope ke variables ko tab bhi yaad rakhta hai jab outer function finish ho chuka ho.',
      '**Async / Await**: Asynchronous code ko clean synchronous style mein likhne aur try/catch se errors handle karne ka tarika.',
      '**TypeScript Generics & Interfaces**: Reusable, type-safe APIs aur data models banane ke liye best tool.'
    ],
    codeExample: {
      language: 'typescript',
      code: `// TypeScript Async Fetcher with Retry & Timeout
async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 500
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    await new Promise((r) => setTimeout(r, delayMs));
    return fetchWithRetry(fn, retries - 1, delayMs * 2);
  }
}`,
      explanation: 'Exponential backoff retry utility jo किसी bhi async function ko type-safe tarike se wrap karti hai.'
    }
  },
  {
    id: 'react_frontend_architecture',
    title: 'React, Hooks & Modern Frontend Engineering',
    category: 'coding',
    keywords: [
      'react', 'reactjs', 'useeffect', 'usestate', 'usememo', 'usecallback', 'virtual dom',
      'tailwind', 'nextjs', 'frontend', 'component', 'redux', 'state management'
    ],
    summaryHinglish:
      'React ek component-based UI library hai jahan UI state ka function hota hai (`UI = f(state)`). Hooks (`useState`, `useEffect`, `useRef`, `useMemo`) functional components mein state aur lifecycle manage karte hain.',
    summaryEnglish:
      'React builds declarative, component-based user interfaces where state updates efficiently reconcile changes to the DOM.',
    keyPoints: [
      '**useState & Immutability**: State ko kabhi direct mutate na karein; hamesha naya reference (`setItems(prev => [...prev, item])`) pass karein.',
      '**useEffect**: External systems (WebSockets, timers, DOM listeners) ke saath sync karne ke liye—aur cleanup function zaroor return karein.',
      '**Performance**: Badi lists ke liye virtualization aur expensive calculations ke liye `useMemo` use karein.',
      '**Custom Hooks**: Reusable stateful logic (jaise `useLocalStorage`, `useDebounce`) extract karne ka cleanest pattern.'
    ],
    codeExample: {
      language: 'tsx',
      code: `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
      explanation: 'Search inputs mein har keystroke par heavy kaam rokne ke liye clean `useDebounce` custom hook.'
    }
  },
  {
    id: 'python_programming',
    title: 'Python Programming, Automation & Data Science',
    category: 'coding',
    keywords: [
      'python', 'list comprehension', 'decorator', 'generator', 'pandas', 'numpy', 'fastapi', 'flask', 'django', 'python script'
    ],
    summaryHinglish:
      'Python duniya ki sabse readable aur versatile programming language hai—AI/ML, Data Science, Backend APIs (FastAPI/Django), Desktop Automation aur Scripting sab jagah top choice hai.',
    summaryEnglish:
      'Python is a high-level, expressive programming language renowned for clean syntax and rich ecosystems across AI, data science, automation, and web backends.',
    keyPoints: [
      '**Pythonic Idioms**: List/Dict comprehensions, context managers (`with open(...)`), aur unpacking code ko concise banate hain.',
      '**Generators (`yield`)**: Bade datasets ko memory mein ek saath load kiye bina lazy stream ki tarah process karte hain.',
      '**Decorators (`@wrap`)**: Functions mein logging, caching (`@lru_cache`), ya auth bina original code chhede add karte hain.',
      '**FastAPI**: Async Python + Pydantic validation ke saath ultra-fast REST APIs aur auto-generated docs deta hai.'
    ],
    codeExample: {
      language: 'python',
      code: `from functools import lru_cache
import time

def timer(func):
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {(time.perf_counter() - t0)*1000:.2f}ms")
        return result
    return wrapper

@lru_cache(maxsize=None)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print("100th Fibonacci:", fib(100))`,
      explanation: 'Memoization (`@lru_cache`) se exponential recursion `O(n)` instant speed mein badal jata hai.'
    }
  },
  {
    id: 'dsa_algorithms',
    title: 'Data Structures & Algorithms (DSA) Complete Guide',
    category: 'coding',
    keywords: [
      'dsa', 'data structure', 'algorithm', 'big o', 'time complexity', 'binary search', 'sorting',
      'quicksort', 'mergesort', 'dynamic programming', 'graph', 'bfs', 'dfs', 'tree', 'hashmap', 'linked list', 'stack', 'queue'
    ],
    summaryHinglish:
      'DSA coding interviews aur fast software likhne ki backbone hai. Sahi Data Structure (HashMap O(1) lookup, Heap priority ke liye, Graph networks ke liye) aur Algorithm (Binary Search, Two Pointers, Sliding Window, Dynamic Programming) slow code ko hazaron guna tez bana dete hain.',
    summaryEnglish:
      'Data Structures organize data efficiently in memory while Algorithms define step-by-step procedures to solve computational problems with optimal time and space complexity.',
    keyPoints: [
      '**HashMap / Set (`O(1)` avg)**: Duplicate dhoondhne, frequency ginn-ne aur Two-Sum jaise problems ka #1 hathiyar.',
      '**Binary Search (`O(log n)`)**: Sorted array ya monotonic answer space ko har step mein aadha kaat deta hai.',
      '**Two Pointers & Sliding Window (`O(n)`)**: Subarray/substring problems ko `O(n²)` se `O(n)` mein laata hai.',
      '**BFS vs DFS**: Shortest path unweighted graph mein chahiye toh BFS (Queue); saare paths/backtracking chahiye toh DFS (Stack/Recursion).',
      '**Dynamic Programming (DP)**: Overlapping subproblems ke results yaad rakhna (Memoization / Tabulation).'
    ],
    codeExample: {
      language: 'python',
      code: `def binary_search(arr: list[int], target: int) -> int:
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      explanation: '10 lakh sorted items mein bhi Binary Search sirf ~20 comparisons mein exact element dhoondh leta hai (`O(log n)`).'
    }
  },
  {
    id: 'sql_databases',
    title: 'Databases: SQL (PostgreSQL/MySQL) & NoSQL (MongoDB)',
    category: 'coding',
    keywords: [
      'sql', 'database', 'postgresql', 'mysql', 'sqlite', 'mongodb', 'nosql', 'acid', 'indexing', 'join', 'inner join', 'left join', 'normalization'
    ],
    summaryHinglish:
      'Databases aapke app ka data safe aur fast queryable rakhte hain. Relational DBs (PostgreSQL, MySQL, SQLite) structured tables, Joins aur ACID transactions ke liye best hain; NoSQL (MongoDB, DynamoDB) flexible JSON documents aur rapid horizontal scaling ke liye.',
    summaryEnglish:
      'Relational databases store structured data with strict schemas and ACID guarantees using SQL, whereas NoSQL databases offer flexible document, key-value, or wide-column storage.',
    keyPoints: [
      '**ACID Properties**: Atomicity (poora ho ya bilkul nahi), Consistency, Isolation, Durability.',
      '**B-Tree Indexing**: Jis column par `WHERE`, `JOIN`, ya `ORDER BY` lagta hai uspar index lagane se full table scan bachta hai.',
      '**JOINs**: `INNER JOIN` (dono mein match), `LEFT JOIN` (left ke saare + right ke matches).',
      '**Query Optimization**: `SELECT *` avoid karein, `EXPLAIN ANALYZE` dekhein, aur N+1 queries batch karein.'
    ],
    codeExample: {
      language: 'sql',
      code: `-- Top 5 Customers by Total Revenue in the Last 30 Days
SELECT 
  u.id,
  u.name,
  COUNT(o.id) AS total_orders,
  SUM(o.amount) AS total_spent
FROM users u
INNER JOIN orders o ON o.user_id = u.id
WHERE o.created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND o.status = 'completed'
GROUP BY u.id, u.name
ORDER BY total_spent DESC
LIMIT 5;`,
      explanation: 'Production analytics ke liye clean JOIN + Filtering + Aggregation SQL query.'
    }
  },

  // ==========================================
  // SCIENCE, SPACE & PHYSICS
  // ==========================================
  {
    id: 'quantum_relativity_physics',
    title: 'Physics: Quantum Mechanics, Relativity & Universe',
    category: 'science',
    keywords: [
      'quantum', 'quantum physics', 'relativity', 'einstein', 'black hole', 'gravity', 'speed of light',
      'schrodinger', 'entanglement', 'wormhole', 'big bang', 'space', 'universe', 'time dilation', 'thermodynamics'
    ],
    summaryHinglish:
      'Modern Physics do mahan pillars par tiki hai: Einstein ki **General Relativity** (jo stars, galaxies, gravity aur black holes ko spacetime ki curvature se samjhati hai) aur **Quantum Mechanics** (jo atoms, electrons aur photons ki microscopic duniya ke probabilistic rules batati hai).',
    summaryEnglish:
      'Modern physics rests on General Relativity—describing gravity as the curvature of spacetime at cosmic scales—and Quantum Mechanics—governing the probabilistic wave-particle behavior of matter and energy at atomic scales.',
    keyPoints: [
      '**E = mc²**: Mass aur Energy ek hi sikke ke do pehlu hain; thoda sa mass bhi huge energy (nuclear fusion in stars) mein badal sakta hai.',
      '**Time Dilation**: Jitna tez aap light ki speed (`299,792 km/s`) ke kareeb chalenge ya strong gravity (Black Hole) ke paas honge, aapke liye samay utna dheema chalega!',
      '**Superposition & Entanglement**: Quantum particle measurement se pehle multiple states mein reh sakta hai, aur entangled particles door hokar bhi instant correlate rehte hain.',
      '**Black Holes**: Aisa region jahan escape velocity light ki speed se bhi zyada hoti hai; iski boundary ko Event Horizon kehte hain.'
    ],
    followUpSuggestions: [
      'Black hole ke andar kya hota hai?',
      'Quantum computing kaise kaam karta hai?',
      'Light ki speed kitni hai?'
    ]
  },
  {
    id: 'biology_dna_human_body',
    title: 'Biology, DNA, Brain & Human Body',
    category: 'science',
    keywords: [
      'dna', 'rna', 'crispr', 'genetics', 'evolution', 'cell', 'mitochondria', 'photosynthesis',
      'human brain', 'neuron', 'immune system', 'biology', 'heart', 'atoms', 'periodic table'
    ],
    summaryHinglish:
      'Har living organism cells se bana hai aur har cell ke andar **DNA** (Deoxyribonucleic Acid) life ka blueprint store karta hai—sirf 4 bases (A, T, C, G) ke code mein! Human brain mein lagbhag **86 billion neurons** hote hain jo trillions of synapses se jude hote hain.',
    summaryEnglish:
      'Living organisms are built from cells guided by DNA—a four-letter genetic code (A, T, C, G)—while the human brain orchestrates thought, memory, and movement across ~86 billion interconnected neurons.',
    keyPoints: [
      '**DNA -> RNA -> Protein**: Molecular biology ka Central Dogma jisse genetic code body ke functional proteins banata hai.',
      '**Mitochondria**: Cell ka powerhouse jo glucose aur oxygen se **ATP** (cellular energy currency) banata hai.',
      '**Neuroplasticity**: Hamara dimaag nayi skills seekhne par zindagi bhar naye neural connections banata aur strong karta hai.',
      '**Photosynthesis**: Plants sunlight + `CO2` + `H2O` ko glucose aur oxygen (`O2`) mein badalte hain—dharti ki poori food chain ka base!'
    ]
  },

  // ==========================================
  // INDIA, HISTORY & WORLD GEOGRAPHY
  // ==========================================
  {
    id: 'india_comprehensive',
    title: 'Bharat (India): History, Culture, Economy, ISRO & Geography',
    category: 'india_history_geo',
    keywords: [
      'india', 'bharat', 'indian history', 'isro', 'chandrayaan', 'upi', 'constitution', 'bhartiya',
      'ahmedabad', 'gujarat', 'delhi', 'mumbai', 'capital of india', 'states of india', 'freedom struggle', 'maurya', 'gupta', 'indus valley'
    ],
    summaryHinglish:
      'Bharat (India) duniya ki sabse purani sabhyataon (Indus Valley Civilization) mein se ek aur aaj duniya ki sabse badi democracy aur fastest-growing major economy hai. ISRO ke Chandrayaan-3 (Moon South Pole landing) se lekar UPI digital payments revolution tak, India heritage aur cutting-edge tech ka anokha sangam hai.',
    summaryEnglish:
      'India (Bharat) blends over 5,000 years of civilizational heritage with modern scientific and economic dynamism—serving as the world’s largest democracy, a global digital public infrastructure leader (UPI/Aadhaar), and an elite spacefaring nation (ISRO).',
    keyPoints: [
      '**Geography & Polity**: 28 States aur 8 Union Territories; Capital: **New Delhi**; Constitution लागू hua: **26 January 1950** (chief architect: Dr. B.R. Ambedkar).',
      '**ISRO Milestones**: Aryabhata (1975), Mars Orbiter Mission Mangalyaan (1st attempt mein Mars orbit!), Chandrayaan-3 (Moon ke South Pole par soft landing karne wala duniya ka pehla desh), aur Aditya-L1 solar mission.',
      '**Digital Public Infrastructure**: **UPI** (Unified Payments Interface) duniya ka sabse bada real-time digital payment system hai.',
      '**Ancient Scientific Legacy**: Zero (`0`) aur decimal place-value system (Aryabhata, Brahmagupta), Sushruta (surgery), Panini (formal grammar—computer languages ki inspiration!).',
      '**Gujarat & Ahmedabad**: Sabarmati Ashram, UNESCO World Heritage Walled City Ahmedabad, GIFT City fintech hub, aur vibrant entrepreneurial culture.'
    ],
    followUpSuggestions: [
      'ISRO ke Chandrayaan-3 ke baare mein batao',
      'UPI kaise kaam karta hai?',
      'World History ke main turning points kya hain?'
    ]
  },
  {
    id: 'world_geography_history',
    title: 'World Geography, Continents, Oceans & Civilizations',
    category: 'india_history_geo',
    keywords: [
      'continents', 'oceans', 'world war', 'renaissance', 'industrial revolution', 'mount everest',
      'nile', 'amazon', 'capitals', 'countries', 'solar system', 'planets', 'earth'
    ],
    summaryHinglish:
      'Prithvi (Earth) par **7 Continents** (Asia, Africa, North America, South America, Antarctica, Europe, Australia) aur **5 Oceans** (Pacific, Atlantic, Indian, Southern, Arctic) hain, aur ~195 sovereign countries hain. Solar System mein 8 planets Sun ke chakkar lagate hain: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.',
    summaryEnglish:
      'Earth comprises 7 continents, 5 oceans, and ~195 countries, orbiting within an 8-planet Solar System shaped by millennia of human civilization, scientific revolutions, and global trade.',
    keyPoints: [
      '**Highest & Deepest**: Sabse oonchi choti **Mount Everest (8,848.86 m)** aur sabse gehra point **Mariana Trench (~10,984 m, Pacific Ocean)**.',
      '**Solar System**: **Jupiter** sabse bada planet hai, **Venus** sabse garam (runaway greenhouse effect), aur **Mars** ko Red Planet kehte hain.',
      '**Historical Turning Points**: Agricultural Revolution -> Printing Press (1440) -> Scientific & Industrial Revolution -> Internet & Computing -> Sovereign AI Era.'
    ]
  },

  // ==========================================
  // BUSINESS, STARTUPS, FINANCE & CAREER
  // ==========================================
  {
    id: 'finance_investing_business',
    title: 'Personal Finance, Investing, Startups & Economics',
    category: 'business_finance',
    keywords: [
      'investing', 'stock market', 'sip', 'mutual fund', 'compounding', 'inflation', 'gdp',
      'startup', 'business', 'marketing', 'money', 'paise kaise', 'wealth', 'budget', 'resume', 'interview'
    ],
    summaryHinglish:
      'Financial freedom aur successful startup dono discipline aur compounding par chalte hain. Personal finance ka golden rule **50/30/20** hai (50% Needs, 30% Wants, 20%+ Savings/Investing), aur startups ka golden rule hai: ek real user pain point dhoondho, fast MVP banao, aur unit economics strong rakho.',
    summaryEnglish:
      'Sustainable wealth and thriving startups rely on compounding, disciplined capital allocation, solving high-value customer problems, and maintaining strong unit economics.',
    keyPoints: [
      '**Power of Compounding**: `A = P(1 + r/n)^(nt)` — jaldi shuru karna high return chase karne se kahin zyada powerful hota hai.',
      '**Emergency Fund First**: Investing se pehle 6 mahine ke living expenses liquid safe fund mein rakhein.',
      '**Diversification**: Index Funds / SIPs, Debt/FD, aur Gold mein risk profile ke hisaab se balance rakhein.',
      '**Startup MVP**: Mahino chhupkar banane ke bajay 2 hafte mein prototype launch karke real users se feedback lein.',
      '**Interview & Resume Tip**: Resume mein duties nahi, measurable impact likhein (`Reduced API latency by 45%`, `Built X used by Y users`).'
    ]
  },

  // ==========================================
  // HEALTH, FITNESS, SLEEP & NUTRITION
  // ==========================================
  {
    id: 'health_fitness_mind',
    title: 'Health, Fitness, Nutrition, Sleep & Mental Wellness',
    category: 'health_fitness',
    keywords: [
      'fitness', 'workout', 'exercise', 'diet', 'protein', 'weight loss', 'muscle', 'sleep',
      'stress', 'meditation', 'health', 'healthy', 'calories', 'bmi', 'water', 'routine'
    ],
    summaryHinglish:
      'Achhi health ke 4 pillars hain: **Quality Sleep (7–8 ghante)**, **Strength + Cardio Movement**, **Balanced Whole-Food Nutrition (adequate protein + fiber + hydration)**, aur **Stress Management**. Consistency kisi bhi crash diet se 100 guna behtar kaam karti hai.',
    summaryEnglish:
      'Optimal physical and mental performance rests on four pillars: restorative 7–8 hour sleep, progressive resistance plus cardiovascular exercise, protein-and-micronutrient-rich whole foods, and daily stress regulation.',
    keyPoints: [
      '**Weight Loss vs Muscle Gain**: Fat loss ke liye gentle calorie deficit (~300–500 kcal) + high protein (`1.2–1.8g per kg bodyweight`) + strength training best hai.',
      '**Sleep Hygiene**: Sone se 45 min pehle bright screens kam karein, subah 10 min natural sunlight lein (circadian rhythm set hoti hai).',
      '**4-7-8 Breathing (Instant Calm)**: 4 sec saans andar, 7 sec hold, 8 sec dheere bahar—nervous system ko turant relax karta hai.',
      '*Note*: Kisi medical condition ya pain ke liye hamesha qualified doctor se consult karein.'
    ]
  },

  // ==========================================
  // PRODUCTIVITY, LEARNING & PSYCHOLOGY
  // ==========================================
  {
    id: 'learning_productivity_psychology',
    title: 'Super-Learning, Focus, Habits & Human Psychology',
    category: 'philosophy_psychology',
    keywords: [
      'focus', 'study', 'padhai', 'memory', 'habits', 'procrastination', 'laziness', 'motivation',
      'pomodoro', 'feynman', 'spaced repetition', 'psychology', 'stoicism', 'philosophy', 'confidence', 'time management'
    ],
    summaryHinglish:
      'Koi bhi mushkil skill tez seekhne ke 3 scientifically proven tarike hain: **Active Recall** (kitab band karke khud se poochna), **Spaced Repetition** (1 din, 3 din, 7 din, 21 din par revise karna), aur **Feynman Technique** (kisi topic ko itni saral bhasha mein samjhana jaise 10 saal ke bachhe ko samjha rahe hon).',
    summaryEnglish:
      'Mastery accelerates when passive re-reading is replaced with Active Recall, Spaced Repetition, the Feynman Technique, and deep distraction-free work blocks.',
    keyPoints: [
      '**2-Minute Rule (Anti-Procrastination)**: Jab kaam shuru karne ka mann na kare, khud se kaho—"Sirf 2 minute karunga/karungi." Starting friction khatam hote hi flow ban jata hai!',
      '**Pomodoro Deep Work**: 25 ya 50 minute zero-phone focus + 5–10 minute walk/water break.',
      '**Atomic Habits**: Roz sirf `1%` behtar banna = 1 saal mein `1.01^365 = 37.7x` improvement!',
      '**Stoic Mindset**: Sirf un cheezon par apni energy lagao jo aapke control mein hain (aapki mehnat, response, aur habits).'
    ]
  },

  // ==========================================
  // MATHEMATICS & LOGICAL FORMULAS
  // ==========================================
  {
    id: 'mathematics_formulas',
    title: 'Mathematics: Algebra, Calculus, Probability & Geometry',
    category: 'math_logic',
    keywords: [
      'math formulas', 'pythagoras', 'quadratic', 'calculus', 'derivative', 'integral',
      'probability', 'bayes', 'trigonometry', 'logarithm', 'prime numbers', 'fibonacci', 'golden ratio'
    ],
    summaryHinglish:
      'Mathematics universe ki language hai! Algebra unknowns solve karta hai, Geometry space aur shapes napta hai, Calculus change aur motion (`dy/dx`, integrals) samjhata hai, aur Probability/Statistics uncertainty aur AI ki foundation hai.',
    summaryEnglish:
      'Mathematics provides the universal formal language for patterns, quantities, geometry, rates of change (calculus), and uncertainty (probability and statistics).',
    keyPoints: [
      '**Quadratic Formula**: `ax² + bx + c = 0` ke roots: `x = (-b ± √(b² - 4ac)) / (2a)`',
      '**Pythagorean Theorem**: Right triangle mein `a² + b² = c²`',
      '**Euler’s Identity**: `e^(iπ) + 1 = 0` — Math ki 5 sabse fundamental constants (`e, i, π, 1, 0`) ek hi equation mein!',
      '**Bayes’ Theorem**: `P(A|B) = [P(B|A) · P(A)] / P(B)` — naye evidence ke baad belief update karne ka formula.'
    ]
  }
];

const EXTRA_CHATGPT_KNOWLEDGE_CORPUS: KnowledgeArticle[] = [
  {
    id: 'science_everyday_phenomena',
    title: 'Everyday Science: Sky, Rain, Electricity, Internet & Nature',
    category: 'science',
    keywords: [
      'sky blue', 'aasman neela', 'rainbow', 'indradhanush', 'barish kaise', 'rain', 'water cycle',
      'electricity', 'bijli', 'wifi', 'how internet works', 'internet kaise chalta', 'gravity kya hai', 'magnet'
    ],
    summaryHinglish:
      'Hamare aas-paas ki har cheez ke peeche mazedar science chhupi hai! Aasman **Rayleigh Scattering** ki wajah se neela dikhta hai (chhoti blue wavelength hawa ke molecules se zyada scatter hoti hai), aur Internet samundar ke neeche bichhi **Submarine Fiber-Optic Cables** mein light pulses ki raftaar se duniya bhar ka data bhejta hai!',
    summaryEnglish:
      'Everyday phenomena are powered by fascinating physics: Rayleigh scattering makes the sky blue, the water cycle drives rainfall, and global submarine fiber-optic cables carry internet packets at near light-speed.',
    keyPoints: [
      '**Aasman Neela Kyun Hai:** Sunlight mein 7 rang hote hain; blue light ki wavelength chhoti hone se wo atmosphere mein charon taraf phail jati hai.',
      '**Internet Kaise Chalta Hai:** Aapka message chhote **Data Packets** mein toot kar Wi-Fi/Tower -> Fiber Optic Cables -> Server tak millseconds mein aata-jata hai.',
      '**Barish (Water Cycle):** Evaporation (bhaap banna) -> Condensation (badal banna) -> Precipitation (barish girna).'
    ],
    followUpSuggestions: ['Taare kyun timtimate hain?', 'Wi-Fi aur Bluetooth mein kya farq hai?']
  },
  {
    id: 'english_communication_confidence',
    title: 'Fluent English Speaking, Communication & Confidence',
    category: 'daily_life',
    keywords: [
      'english kaise sikhe', 'spoken english', 'fluent english', 'communication skills',
      'public speaking', 'interview tips', 'self introduction', 'vocabulary', 'grammar'
    ],
    summaryHinglish:
      'Fluent English aur shandaar communication seekhne ka sabse bada secret grammar ratna nahi, balki **roz bolne aur sochne ki practice** hai! Roz 15 minute loud reading, mirror talk, aur apne din ko English mein describe karne se 30 din mein confidence double ho jata hai.',
    summaryEnglish:
      'Fluency and charismatic communication come from daily active speaking, thinking directly in the target language, listening to clear speakers, and keeping sentences simple and expressive.',
    keyPoints: [
      '**Think in English:** Dimaag mein Hindi se translate karne ke bajay chhote-chhote sentences seedha English mein sochein.',
      '**Shadowing Technique:** Kisi acche speaker ki line suno aur turant unke tone mein repeat karo.',
      '**3-Part Self Introduction:** 1) Present (Aap kaun ho & kya karte ho), 2) Past (Key skill/project), 3) Future (Aapka goal kya hai).'
    ],
    followUpSuggestions: ['Mere liye ek smart Self-Introduction likho', 'Roz use hone wale 10 smart English sentences batao']
  },
  {
    id: 'cooking_food_recipes',
    title: 'Quick & Tasty Indian Recipes (Chai, Maggi, Paneer, Cold Coffee)',
    category: 'daily_life',
    keywords: [
      'recipe', 'kaise banaye', 'chai kaise', 'masala chai', 'cold coffee', 'maggi',
      'paneer', 'pasta', 'omelette', 'khana banana', 'cooking', 'breakfast idea'
    ],
    summaryHinglish:
      'Accha khana aur cafe-style drinks ghar par banana super fun aur easy hai! Sahi flame timing aur fresh masalon se 10 minute mein magic ban jata hai.',
    summaryEnglish:
      'Delicious cafe-style beverages and quick Indian comfort dishes rely on fresh aromatics, balanced seasoning, and proper heat control.',
    keyPoints: [
      '**Kadak Masala Chai:** Paani mein kuta adrak + elaichi pehle 2 min ubaalo -> chai patti + cheeni -> fir doodh daal kar 3 ubaal do!',
      '**Cafe Cold Coffee:** 1 tbsp coffee + 2 tbsp sugar + 2 tbsp gunguna paani khoob froth karo, fir chilled milk aur ice cubes daalo!',
      '**Quick Protein Snack:** Roasted chana / Paneer bhurji toast / Peanut butter banana shake—5 minute mein tasty aur healthy!'
    ],
    followUpSuggestions: ['Cafe jaisi Cold Coffee ki exact recipe batao', 'Hostel/Student ke liye 5-minute snacks batao']
  },
  {
    id: 'gaming_movies_music_popculture',
    title: 'Gaming, Game Dev, Anime, Movies & Music Vibes',
    category: 'daily_life',
    keywords: [
      'gaming', 'game kaise banaye', 'game development', 'unity', 'unreal', 'bgmi', 'minecraft',
      'gta', 'chess', 'anime', 'movies', 'movie recommend', 'music'
    ],
    summaryHinglish:
      'Chaahe high-FPS gaming ho, Chess strategy ho, ya khud ka game code karna—games creativity aur reflexes dono sharp karte hain! Agar aap khud game banana chahte ho toh **Web/JS Canvas**, **Godot**, ya **Unity (C#)** se shuru karna best hai.',
    summaryEnglish:
      'Modern gaming and interactive media blend real-time graphics, physics engines, storytelling, and strategic thinking—and anyone can start building games using HTML5 Canvas, Godot, or Unity.',
    keyPoints: [
      '**Browser Game in 5 Mins:** HTML5 `<canvas>` + JavaScript `requestAnimationFrame` se Snake, Flappy Bird ya Space Shooter turant ban jata hai!',
      '**Sci-Fi & Inspiring Movies:** *Interstellar*, *3 Idiots*, *The Social Network*, *Spider-Man: Into the Spider-Verse*, *Your Name*.',
      '**FPS Boost Tip:** Background startup apps band rakhein, High Performance power plan lagayein aur drivers clean rakhein.'
    ],
    followUpSuggestions: ['HTML/JS mein ek playable Snake Game ka code likho', 'Koi mind-blowing Sci-Fi movie suggest karo']
  }
];

RITU_KNOWLEDGE_CORPUS.push(...EXTRA_CHATGPT_KNOWLEDGE_CORPUS);

