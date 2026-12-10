import { useEffect, useState } from 'react';

const SOURCE = `#include <bits/stdc++.h>
using namespace std;

// Maximum subarray sum (Kadane)
int main() {
  int n;
  cin >> n;
  long long best = LLONG_MIN, cur = 0;
  for (int i = 0; i < n; i++) {
    long long x;
    cin >> x;
    cur = max(x, cur + x);
    best = max(best, cur);
  }
  cout << best << "\\n";
}`;

const TESTS = 6;
const HIDDEN_FROM = 2; // tests with index >= 2 are hidden cases
const STEPS = ['Queued', 'Compiling', 'Running', 'Verdict'];
const STEP_OF = { idle: -1, typing: -1, queued: 0, compiling: 1, running: 2, accepted: 3 };

const TOKEN =
  /(\/\/.*$)|(#include.*$)|("(?:[^"\\]|\\.)*")|(\b\d+\b)|(\b(?:int|long|for|return|using|namespace)\b)|(\b(?:cin|cout|max|LLONG_MIN|std)\b)/g;
const CLASSES = ['text-[#8b949e]', 'text-[#ff7b72]', 'text-[#a5d6ff]', 'text-[#79c0ff]', 'text-[#ff7b72]', 'text-[#d2a8ff]'];

function highlight(line) {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const g = m.slice(1).findIndex(Boolean);
    out.push(
      <span key={m.index} className={CLASSES[g]}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function EditorDemo() {
  const [typed, setTyped] = useState(SOURCE.length);
  const [phase, setPhase] = useState('accepted');
  const [passed, setPassed] = useState(TESTS);

  useEffect(() => {
    if (reduceMotion()) return undefined;
    let cancelled = false;
    const alive = async (ms) => {
      await sleep(ms);
      return !cancelled;
    };

    (async () => {
      while (!cancelled) {
        setPhase('typing');
        setPassed(0);
        for (let i = 0; i <= SOURCE.length; i += 2) {
          setTyped(i);
          if (!(await alive(24))) return;
        }
        setTyped(SOURCE.length);
        if (!(await alive(600))) return;
        setPhase('queued');
        if (!(await alive(800))) return;
        setPhase('compiling');
        if (!(await alive(1000))) return;
        setPhase('running');
        for (let t = 1; t <= TESTS; t++) {
          if (!(await alive(480))) return;
          setPassed(t);
        }
        setPhase('accepted');
        if (!(await alive(4200))) return;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const lines = SOURCE.slice(0, typed).split('\n');
  const total = SOURCE.split('\n').length;
  const step = STEP_OF[phase];
  const done = phase === 'accepted';
  const busy = phase !== 'typing' && !done;

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0e0e0e] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.4)] text-left">
      {/* title bar */}
      <div className="flex items-center justify-between h-11 px-4 border-b border-[#1e1e1e] bg-[#111]">
        <div className="flex items-center gap-1.5 w-16">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2a2a2a]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#2a2a2a]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#2a2a2a]" />
        </div>
        <span className="font-mono text-xs text-[#8b949e]">A. Max Subarray — solution.cpp</span>
        <div className="flex gap-1.5 w-16 justify-end">
          <span className="font-mono text-[10px] px-2 py-1 rounded border border-[#2a2a2a] text-[#8b949e]">▶ Run</span>
        </div>
      </div>

      {/* code */}
      <pre
        className="font-mono text-[12.5px] leading-6 px-4 py-4 overflow-hidden text-[#e6edf3]"
        style={{ minHeight: `${total * 24 + 32}px` }}
        aria-label="Animated example of a C++ solution being written"
      >
        {lines.map((line, i) => (
          <div key={i} className="flex gap-4 whitespace-pre">
            <span className="w-4 text-right text-[#484f58] select-none">{i + 1}</span>
            <code>
              {highlight(line)}
              {i === lines.length - 1 && phase === 'typing' && (
                <span className="inline-block w-[7px] h-[15px] -mb-[3px] ml-px bg-[#e6edf3] animate-caret" />
              )}
            </code>
          </div>
        ))}
      </pre>

      {/* judge panel */}
      <div className="border-t border-[#1e1e1e] bg-[#111] px-4 py-4">
        <ol className="flex flex-wrap items-center gap-y-2 gap-x-2 text-[11px] font-mono">
          {STEPS.map((s, i) => {
            const active = i === step && !done;
            const complete = i < step || (done && i <= step);
            return (
              <li key={s} className="flex items-center gap-2">
                <span
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-md border transition-colors duration-300 ${
                    complete
                      ? 'border-[#1a7f46]/50 text-[#3fb950] bg-[#1a7f46]/10'
                      : active
                        ? 'border-[#444] text-white bg-[#1c1c1c]'
                        : 'border-[#222] text-[#555]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      complete ? 'bg-[#3fb950]' : active ? 'bg-white animate-pulse' : 'bg-[#333]'
                    }`}
                  />
                  {s}
                </span>
                {i < STEPS.length - 1 && <span className="text-[#333]">›</span>}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1.5">
            {Array.from({ length: TESTS }, (_, i) => {
              const ok = i < passed;
              const current = phase === 'running' && i === passed;
              return (
                <span
                  key={i}
                  title={i >= HIDDEN_FROM ? 'Hidden test case' : 'Sample test case'}
                  className={`w-8 h-8 rounded-md border flex items-center justify-center font-mono text-[11px] transition-all duration-300 ${
                    ok
                      ? 'bg-[#1a7f46]/15 border-[#1a7f46]/60 text-[#3fb950]'
                      : current
                        ? 'border-[#555] text-white animate-pulse-ring'
                        : 'border-[#222] text-[#555]'
                  }`}
                >
                  {ok ? '✓' : i >= HIDDEN_FROM ? '🔒︎' : i + 1}
                </span>
              );
            })}
          </div>

          <div className="text-right min-h-[38px]">
            {done ? (
              <>
                <div className="flex items-center justify-end gap-2 text-sm font-semibold text-[#3fb950]">
                  <span className="w-2 h-2 rounded-full bg-[#3fb950]" />
                  Accepted
                </div>
                <div className="font-mono text-[11px] text-[#8b949e]">
                  {TESTS}/{TESTS} · 18 ms · 3.4 MB
                </div>
              </>
            ) : (
              <div className="font-mono text-[11px] text-[#8b949e] pt-2">
                {busy ? `${passed}/${TESTS} tests` : 'waiting for submission'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
