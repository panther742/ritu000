/**
 * RITU SOVEREIGN MATH, ALGEBRA & UNIT CONVERSION ENGINE
 * 100% Own Brain — Zero External APIs
 */

export interface MathSolution {
  handled: boolean;
  expression?: string;
  answer?: string;
  steps?: string[];
  explanationHinglish?: string;
}

const UNIT_CONVERSIONS: Array<{
  pattern: RegExp;
  convert: (val: number) => { result: string; formula: string };
}> = [
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:km|kilometer|kilometers|किलोमीटर)\s*(?:to|in|into|me|mein|=)\s*(?:miles?|mi)/i,
    convert: (v) => ({ result: `${(v * 0.621371).toFixed(4)} miles`, formula: '1 km = 0.621371 miles' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:miles?|mi)\s*(?:to|in|into|me|mein|=)\s*(?:km|kilometer|kilometers)/i,
    convert: (v) => ({ result: `${(v * 1.60934).toFixed(4)} km`, formula: '1 mile = 1.60934 km' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:kg|kilogram|kilograms|किलो)\s*(?:to|in|into|me|mein|=)\s*(?:lbs?|pounds?)/i,
    convert: (v) => ({ result: `${(v * 2.20462).toFixed(3)} lbs`, formula: '1 kg = 2.20462 lbs' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)\s*(?:to|in|into|me|mein|=)\s*(?:kg|kilogram|kilograms)/i,
    convert: (v) => ({ result: `${(v * 0.453592).toFixed(3)} kg`, formula: '1 lb = 0.453592 kg' }),
  },
  {
    pattern: /(-?\d+(?:\.\d+)?)\s*°?\s*(?:c|celsius|centigrade)\s*(?:to|in|into|me|mein|=)\s*°?\s*(?:f|fahrenheit)/i,
    convert: (v) => ({ result: `${((v * 9) / 5 + 32).toFixed(2)} °F`, formula: '°F = (°C × 9/5) + 32' }),
  },
  {
    pattern: /(-?\d+(?:\.\d+)?)\s*°?\s*(?:f|fahrenheit)\s*(?:to|in|into|me|mein|=)\s*°?\s*(?:c|celsius)/i,
    convert: (v) => ({ result: `${(((v - 32) * 5) / 9).toFixed(2)} °C`, formula: '°C = (°F − 32) × 5/9' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:cm|centimeters?)\s*(?:to|in|into|me|mein|=)\s*(?:inch|inches|in)/i,
    convert: (v) => ({ result: `${(v / 2.54).toFixed(3)} inches`, formula: '1 inch = 2.54 cm' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:feet|ft|foot)\s*(?:to|in|into|me|mein|=)\s*(?:m|meters?|cm)/i,
    convert: (v) => ({ result: `${(v * 0.3048).toFixed(3)} m (${(v * 30.48).toFixed(1)} cm)`, formula: '1 ft = 0.3048 m = 30.48 cm' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:usd|dollars?|\$)\s*(?:to|in|into|me|mein|=)\s*(?:inr|rupees?|rs|₹)/i,
    convert: (v) => ({ result: `≈ ₹${(v * 84.5).toLocaleString('en-IN', { maximumFractionDigits: 2 })} INR`, formula: 'Approx reference rate: 1 USD ≈ ₹84.50 INR' }),
  },
  {
    pattern: /(\d+(?:\.\d+)?)\s*(?:gb|gigabytes?)\s*(?:to|in|into|me|mein|=)\s*(?:mb|megabytes?)/i,
    convert: (v) => ({ result: `${(v * 1024).toLocaleString()} MB`, formula: '1 GB = 1,024 MB' }),
  },
];

function factorial(n: number): number {
  if (n < 0 || n > 170 || !Number.isInteger(n)) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function solveMathOrLogic(rawInput: string): MathSolution {
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  // 1. Check Unit Conversions
  for (const conv of UNIT_CONVERSIONS) {
    const m = text.match(conv.pattern);
    if (m) {
      const val = parseFloat(m[1]);
      const { result, formula } = conv.convert(val);
      return {
        handled: true,
        expression: m[0],
        answer: result,
        steps: [`Input value: **${val}**`, `Formula used: \`${formula}\``, `Final Answer: **${result}**`],
        explanationHinglish: `Maine convert kar diya! **${m[0]}** barabar hota hai **${result}**.`,
      };
    }
  }

  // 2. Percentage queries: "what is 18% of 4500" or "4500 ka 18 percent kitna hoga"
  const pctMatch1 = lower.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:of|ka|ki)\s*(\d+(?:\.\d+)?)/i);
  const pctMatch2 = lower.match(/(\d+(?:\.\d+)?)\s*(?:ka|ki)\s*(\d+(?:\.\d+)?)\s*(?:%|percent)/i);
  if (pctMatch1 || pctMatch2) {
    const pct = pctMatch1 ? parseFloat(pctMatch1[1]) : parseFloat(pctMatch2![2]);
    const base = pctMatch1 ? parseFloat(pctMatch1[2]) : parseFloat(pctMatch2![1]);
    const ans = (pct / 100) * base;
    const formatted = Number.isInteger(ans) ? String(ans) : ans.toFixed(4).replace(/\.?0+$/, '');
    return {
      handled: true,
      expression: `${pct}% of ${base}`,
      answer: formatted,
      steps: [
        `Formula: \`(Percentage ÷ 100) × Value\``,
        `Calculation: \`(${pct} ÷ 100) × ${base} = ${formatted}\``,
      ],
      explanationHinglish: `**${base}** ka **${pct}%** hota hai **${formatted}**.`,
    };
  }

  // 3. Natural language Hinglish arithmetic: "1450 ko 12 se divide karo", "25 aur 75 jodo", "multiply 48 by 19"
  const hinglishDiv = lower.match(/(-?\d+(?:\.\d+)?)\s*(?:ko|divided by)\s*(-?\d+(?:\.\d+)?)\s*(?:se\s*)?(?:divide|bhaag)/i);
  if (hinglishDiv) {
    const a = parseFloat(hinglishDiv[1]);
    const b = parseFloat(hinglishDiv[2]);
    if (b === 0) {
      return {
        handled: true,
        expression: `${a} ÷ 0`,
        answer: 'Undefined (Division by zero)',
        explanationHinglish: 'Zero (0) se kisi number ko divide nahi kiya ja sakta (Undefined).',
      };
    }
    const ans = a / b;
    const cleanAns = Number.isInteger(ans) ? String(ans) : ans.toFixed(4).replace(/\.?0+$/, '');
    return {
      handled: true,
      expression: `${a} ÷ ${b}`,
      answer: cleanAns,
      steps: [`Dividend: ${a}, Divisor: ${b}`, `Quotient: **${cleanAns}**` + (Number.isInteger(a) && Number.isInteger(b) ? ` (Integer quotient: ${Math.trunc(a / b)}, Remainder: ${a % b})` : '')],
      explanationHinglish: `**${a}** ko **${b}** se divide karne par answer aata hai **${cleanAns}**.`,
    };
  }

  // 4. Quadratic / Linear Single-Variable Equation Solver: e.g. "solve 2x + 5 = 17" or "x^2 - 5x + 6 = 0"
  if (/(?:solve|hal karo|roots? of|x\s*=|\dx|\bx\^2|\bx²)/i.test(text) && text.includes('=')) {
    const eqMatch = text.match(/([0-9xX+\-*/^².()\s]+=[0-9xX+\-*/^².()\s]+)/);
    if (eqMatch) {
      const rawEq = eqMatch[1].replace(/²/g, '^2').replace(/\s+/g, '');
      const parts = rawEq.split('=');
      if (parts.length === 2) {
        const evalSide = (expr: string, xVal: number): number => {
          const prepared = expr
            .replace(/(\d)([xX])/g, '$1*$2')
            .replace(/([xX])(\d)/g, '$1*$2')
            .replace(/\)\(/g, ')*(')
            .replace(/\^/g, '**')
            .replace(/[xX]/g, `(${xVal})`);
          if (!/^[0-9+\-*/().\s]+$/.test(prepared)) return NaN;
          return Function(`"use strict"; return (${prepared});`)();
        };

        try {
          // Evaluate f(x) = LHS - RHS at x = 0, 1, -1 to extract quadratic coefficients a*x^2 + b*x + c = 0
          const f0 = evalSide(parts[0], 0) - evalSide(parts[1], 0);
          const f1 = evalSide(parts[0], 1) - evalSide(parts[1], 1);
          const fm1 = evalSide(parts[0], -1) - evalSide(parts[1], -1);
          const f2 = evalSide(parts[0], 2) - evalSide(parts[1], 2);

          if ([f0, f1, fm1, f2].every((v) => typeof v === 'number' && !isNaN(v))) {
            const c = f0;
            const a = (f1 + fm1 - 2 * c) / 2;
            const b = (f1 - fm1) / 2;
            // Check if polynomial degree <= 2 matches f(2)
            if (Math.abs(a * 4 + b * 2 + c - f2) < 1e-7) {
              if (Math.abs(a) < 1e-9 && Math.abs(b) > 1e-9) {
                // Linear equation b*x + c = 0
                const root = -c / b;
                const cleanRoot = Number.isInteger(root) ? String(root) : root.toFixed(4).replace(/\.?0+$/, '');
                return {
                  handled: true,
                  expression: eqMatch[1].trim(),
                  answer: `x = ${cleanRoot}`,
                  steps: [
                    `Standard linear form: \`${b}x + (${c}) = 0\``,
                    `Isolate x: \`x = ${-c} / ${b}\``,
                    `Solution: **x = ${cleanRoot}**`,
                  ],
                  explanationHinglish: `Is equation **${eqMatch[1].trim()}** ko solve karne par **x = ${cleanRoot}** milta hai!`,
                };
              } else if (Math.abs(a) >= 1e-9) {
                // Quadratic equation a*x^2 + b*x + c = 0
                const disc = b * b - 4 * a * c;
                if (disc >= 0) {
                  const r1 = (-b + Math.sqrt(disc)) / (2 * a);
                  const r2 = (-b - Math.sqrt(disc)) / (2 * a);
                  const fmt = (n: number) => (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(4).replace(/\.?0+$/, ''));
                  const ansStr = Math.abs(r1 - r2) < 1e-9 ? `x = ${fmt(r1)}` : `x = ${fmt(r1)}, x = ${fmt(r2)}`;
                  return {
                    handled: true,
                    expression: eqMatch[1].trim(),
                    answer: ansStr,
                    steps: [
                      `Quadratic Standard Form: \`${a}x² + (${b})x + (${c}) = 0\``,
                      `Discriminant: \`Δ = b² - 4ac = (${b})² - 4(${a})(${c}) = ${fmt(disc)}\``,
                      `Quadratic Formula: \`x = (-b ± √Δ) / 2a\``,
                      `Roots: **${ansStr}**`,
                    ],
                    explanationHinglish: `Quadratic equation **${eqMatch[1].trim()}** ke roots hain: **${ansStr}**.`,
                  };
                } else {
                  const real = (-b / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
                  const imag = (Math.sqrt(-disc) / Math.abs(2 * a)).toFixed(3).replace(/\.?0+$/, '');
                  return {
                    handled: true,
                    expression: eqMatch[1].trim(),
                    answer: `x = ${real} ± ${imag}i`,
                    steps: [
                      `Discriminant \`Δ = ${disc} < 0\` (Complex roots)`,
                      `Roots: **x = ${real} + ${imag}i** aur **x = ${real} - ${imag}i**`,
                    ],
                    explanationHinglish: `Iska discriminant negative hai, toh complex roots hain: **x = ${real} ± ${imag}i**.`,
                  };
                }
              }
            }
          }
        } catch {
          // continue to general expression parser
        }
      }
    }
  }

  // 5. Prime / Factorial / GCD / Fibonacci checks
  const factMatch = lower.match(/(?:factorial of\s*(\d+)|(\d+)\s*!)(?!\s*=)/i);
  if (factMatch && (lower.includes('factorial') || /^\s*\d+\s*!\s*\??\s*$/.test(text))) {
    const n = parseInt(factMatch[1] || factMatch[2], 10);
    if (n <= 170) {
      const val = factorial(n);
      return {
        handled: true,
        expression: `${n}!`,
        answer: String(val),
        steps: [`${n}! = ${n <= 8 ? Array.from({ length: n }, (_, i) => i + 1).join(' × ') || '1' : `1 × 2 × ... × ${n}`} = **${val}**`],
        explanationHinglish: `**${n}!** (${n} factorial) ki value hai **${val}**.`,
      };
    }
  }

  const primeMatch = lower.match(/is\s+(\d+)\s+(?:a\s+)?prime|kya\s+(\d+)\s+prime\s+hai/i);
  if (primeMatch) {
    const n = parseInt(primeMatch[1] || primeMatch[2], 10);
    let isPrime = n > 1;
    let divisor = 0;
    for (let i = 2; i * i <= n; i++) {
      if (n % i === 0) {
        isPrime = false;
        divisor = i;
        break;
      }
    }
    return {
      handled: true,
      expression: `Prime Check(${n})`,
      answer: isPrime ? `Yes, ${n} is a Prime Number` : `No, ${n} is Composite (divisible by ${divisor})`,
      explanationHinglish: isPrime
        ? `Haan! **${n}** ek **Prime Number** hai—ye sirf 1 aur khud (${n}) se divide hota hai.`
        : `Nahi, **${n}** prime number nahi hai kyunki ye **${divisor}** se divide ho jata hai (\`${n} = ${divisor} × ${n / divisor}\`).`,
    };
  }

  // 6. Direct Mathematical Expression Evaluator (supports +, -, *, /, %, ^, sqrt, sin, cos, tan, log, pi)
  // Trigger only if message clearly looks like a math query/expression
  const cleanedMathCandidate = text
    .replace(/^(?:what is|calculate|compute|solve|evaluate|kitna hota hai|kitna hoga|batao|ritu)\s+/i, '')
    .replace(/\s+(?:kitna hota hai|kitna hoga|barabar kya hai|equals what|\?)+$/i, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'Math.PI')
    .trim();

  // Must contain at least one digit and one math operator or math function, and no stray words
  const hasMathOp = /[+\-*/%^]|sqrt|sin|cos|tan|log|pow/i.test(cleanedMathCandidate);
  const hasDigit = /\d/.test(cleanedMathCandidate);

  const jsSafeExpr = cleanedMathCandidate
    .replace(/\bsqrt\s*\(/gi, 'Math.sqrt(')
    .replace(/\bsin\s*\(/gi, 'Math.sin(')
    .replace(/\bcos\s*\(/gi, 'Math.cos(')
    .replace(/\btan\s*\(/gi, 'Math.tan(')
    .replace(/\blog10\s*\(/gi, 'Math.log10(')
    .replace(/\blog\s*\(/gi, 'Math.log(')
    .replace(/\babs\s*\(/gi, 'Math.abs(')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\^/g, '**');

  const strippedIdentifiers = jsSafeExpr.replace(/Math\.(sqrt|sin|cos|tan|log10|log|abs|PI)/g, '');
  if (hasMathOp && hasDigit && /^[0-9+\-*/%.()\s]+$/.test(strippedIdentifiers)) {
    // Avoid treating simple dates like "2026-11-30" or phone ranges as math unless asked to calculate
    const looksLikeDate = /^\d{4}-\d{1,2}-\d{1,2}$/.test(cleanedMathCandidate);
    if (!looksLikeDate) {
      try {
        const val = Function(`"use strict"; return (${jsSafeExpr});`)();
        if (typeof val === 'number' && Number.isFinite(val)) {
          const formatted = Number.isInteger(val)
            ? val.toLocaleString('en-IN')
            : Number(val.toFixed(6)).toString();
          return {
            handled: true,
            expression: cleanedMathCandidate,
            answer: formatted,
            steps: [`Expression: \`${cleanedMathCandidate}\``, `Result: **${formatted}**`],
            explanationHinglish: `Calculation ready hai! \`${cleanedMathCandidate}\` = **${formatted}**`,
          };
        }
      } catch {
        // Not a valid pure expression
      }
    }
  }

  return { handled: false };
}
