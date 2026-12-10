import { useRef } from 'react';
import { gsap, useGSAP } from './gsap';

const NODES = ['Web', 'API', 'Queue', 'Judge', 'DB'];

const STEPS = [
  {
    title: 'You hit Submit',
    body: 'The API checks your session and the room, stores the submission and hands back a job id right away.',
    logs: ['POST /submissions/K7Q2X9/problems/3/submit', '← { jobId: "41" }'],
  },
  {
    title: 'It waits in the queue',
    body: 'Redis and BullMQ hold the job, with retries and exponential backoff. The API is already free for the next request.',
    logs: ['queue  code-execution-jobs ← job 41', 'attempts: 3 · backoff: exponential'],
  },
  {
    title: 'The judge compiles and runs it',
    body: 'A worker picks the job up, compiles with g++, then runs your binary on every test case under time and memory limits.',
    logs: ['judge  g++ solution.cpp ✓', 'judge  tests 1 … 6 ✓'],
  },
  {
    title: 'You get a verdict',
    body: 'The verdict is saved to Postgres and shown in your editor: Accepted, Wrong Answer, Time Limit Exceeded and the rest.',
    logs: ['db     submission 41 → Accepted', 'verdict  Accepted'],
  },
];

const ACTIVE = { borderColor: '#1a7f46', backgroundColor: '#eaf6ee', color: '#0a0a0a' };
const IDLE = { borderColor: '#ebebeb', backgroundColor: '#ffffff', color: '#8f8f8f' };

export default function Pipeline() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // Desktop: pin the section and scrub one timeline with the scroll position.
      // Mobile / reduced motion: nothing is hidden, so the full story simply reads top to bottom.
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const steps = q('[data-step]');
        const nodes = q('[data-node]');
        const fill = q('[data-fill]');
        const dot = q('[data-dot]');
        const term = q('[data-term]');
        const logs = STEPS.map((_, i) => q(`[data-log="${i}"]`));

        gsap.set(steps, { opacity: 0.28 });
        gsap.set(steps[0], { opacity: 1 });
        gsap.set(nodes.slice(1), IDLE);
        gsap.set(fill, { scaleX: 0 });
        gsap.set(dot, { left: '0%' });
        gsap.set(logs.flat(), { opacity: 0, y: 10 });
        gsap.set(logs[0], { opacity: 1, y: 0 });

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top 64px',
            end: '+=2800',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        STEPS.forEach((_, i) => {
          const at = `s${i}`;
          tl.addLabel(at, i * 1.2);
          if (i > 0) tl.to(steps[i - 1], { opacity: 0.28, duration: 0.3 }, at);
          tl.to(steps[i], { opacity: 1, duration: 0.3 }, at);
          tl.to(fill, { scaleX: (i + 1) / 4, duration: 1 }, at);
          tl.to(dot, { left: `${(i + 1) * 25}%`, duration: 1 }, at);
          tl.to(nodes[i + 1], { ...ACTIVE, duration: 0.2 }, `${at}+=0.85`);
          if (i > 0) tl.to(logs[i], { opacity: 1, y: 0, stagger: 0.25, duration: 0.4 }, `${at}+=0.2`);
        });
        tl.to(term, { borderColor: 'rgba(26,127,70,0.55)', boxShadow: '0 20px 50px -20px rgba(26,127,70,0.35)', duration: 0.5 }, 's3+=0.8');
        tl.to({}, { duration: 0.8 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="how" ref={root} className="relative border-t border-lp-line lg:h-[calc(100vh-4rem)] overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 py-24 lg:py-0 lg:h-full grid lg:grid-cols-[1fr_1.1fr] gap-14 lg:gap-20 items-center">
        {/* story */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lp-accent">Under the hood</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-lp-text max-w-md">
            From keystroke to verdict, in four steps.
          </h2>
          <ol className="mt-10 space-y-7 border-l border-lp-line pl-7">
            {STEPS.map((s, i) => (
              <li key={s.title} data-step className="relative">
                <span className="absolute -left-[37px] top-0.5 w-5 h-5 rounded-full bg-lp-bg border border-lp-line flex items-center justify-center font-mono text-[10px] text-lp-accent">
                  {i + 1}
                </span>
                <h3 className="font-semibold text-lp-text">{s.title}</h3>
                <p className="mt-1.5 text-sm text-lp-muted leading-relaxed max-w-md">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* visual */}
        <div className="min-w-0">
          <div className="relative">
            <div className="absolute top-[38px] left-[38px] right-[38px] h-px bg-black/10">
              <div data-fill className="absolute left-0 right-0 -top-px h-[2px] origin-left bg-lp-accent" />
              <div
                data-dot
                className="absolute top-0 left-full -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-lp-accent shadow-[0_0_0_5px_rgba(26,127,70,0.2)]"
              />
            </div>
            <div className="relative flex justify-between">
              {NODES.map((n, i) => (
                <div
                  key={n}
                  data-node
                  style={ACTIVE}
                  className="w-[76px] h-[76px] rounded-xl border flex flex-col items-center justify-center gap-1"
                >
                  <span className="font-mono text-[10px] opacity-50">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-mono text-xs font-semibold tracking-wide uppercase">{n}</span>
                </div>
              ))}
            </div>
          </div>

          <div data-term className="mt-10 rounded-xl border border-lp-line bg-white overflow-hidden">
            <div className="flex items-center justify-between px-4 h-10 border-b border-lp-line">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="w-2.5 h-2.5 rounded-full bg-black/10" />
                ))}
              </div>
              <span className="font-mono text-[11px] text-lp-muted">example trace</span>
              <span className="w-10" />
            </div>
            <div className="p-5 font-mono text-[12.5px] leading-7 min-h-[240px]">
              {STEPS.map((s, i) =>
                s.logs.map((line, j) => (
                  <div
                    key={`${i}-${j}`}
                    data-log={i}
                    className={`whitespace-pre-wrap break-words ${
                      i === STEPS.length - 1 && j === 1 ? 'text-lp-accent font-semibold' : 'text-lp-text/80'
                    }`}
                  >
                    <span className="text-lp-muted select-none">{j === 0 ? '$ ' : '  '}</span>
                    {line}
                  </div>
                )),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
