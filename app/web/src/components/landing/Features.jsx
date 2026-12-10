import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from './gsap';

const card = 'lp-spot rounded-2xl border border-lp-line bg-lp-card p-6 transition-colors duration-300 hover:border-paper/25';
const eyebrow = 'font-mono text-[11px] uppercase tracking-[0.14em] text-lp-accent';

function Heading({ children, body }) {
  return (
    <>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-lp-text">{children}</h3>
      <p className="mt-2 text-sm text-lp-muted leading-relaxed">{body}</p>
    </>
  );
}

function Limit({ label, value, pct }) {
  return (
    <div data-limit>
      <div className="flex justify-between font-mono text-[11px] mb-1.5">
        <span className="text-lp-muted">{label}</span>
        <span className="text-lp-text">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-black/[0.07] overflow-hidden">
        <div data-fill className="h-full rounded-full bg-lp-accent origin-left" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const STANDINGS = [
  ['1', 'ada', '4', '1:12:08'],
  ['2', 'linus', '4', '1:31:40'],
  ['3', 'grace', '3', '0:58:21'],
  ['4', 'you', '2', '0:41:07'],
];

const VERDICTS = [
  ['Accepted', 'text-lp-accent bg-lp-accent/10 border-lp-accent/30'],
  ['Wrong Answer', 'text-danger bg-danger/10 border-danger/25'],
  ['Time Limit Exceeded', 'text-[#a86a00] bg-[#c99a00]/10 border-[#c99a00]/30'],
  ['Compilation Error', 'text-lp-text bg-black/[0.04] border-lp-line'],
  ['Runtime Error', 'text-danger bg-danger/10 border-danger/25'],
];

export default function Features() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = q('[data-card]');
        gsap.set(cards, { opacity: 0, y: 40 });
        ScrollTrigger.batch(cards, {
          start: 'top 90%',
          once: true,
          onEnter: (els) =>
            gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', overwrite: true }),
        });

        q('[data-limit]').forEach((el) => {
          const fill = el.querySelector('[data-fill]');
          gsap.set(fill, { scaleX: 0 });
          ScrollTrigger.create({
            trigger: el,
            start: 'top 92%',
            once: true,
            onEnter: () => gsap.to(fill, { scaleX: 1, duration: 1.4, ease: 'power3.out' }),
          });
        });
      });

      // cursor-follow spotlight
      const cleanups = q('[data-card]').map((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${e.clientX - r.left}px`);
          el.style.setProperty('--my', `${e.clientY - r.top}px`);
        };
        el.addEventListener('pointermove', move);
        return () => el.removeEventListener('pointermove', move);
      });

      return () => {
        mm.revert();
        cleanups.forEach((fn) => fn());
      };
    },
    { scope: root },
  );

  return (
    <section id="features" ref={root} className="border-t border-lp-line">
      <div className="max-w-6xl mx-auto px-6 py-24">
        <p className={eyebrow}>Features</p>
        <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-lp-text max-w-2xl">
          Everything a contest needs, nothing it doesn’t.
        </h2>

        <div className="mt-12 grid lg:grid-cols-6 gap-4">
          <div data-card className={`${card} lg:col-span-3`}>
            <p className={eyebrow}>Rooms</p>
            <Heading body="Create a contest, hand out a room code, and everyone who joins sees the same problem set.">
              Contest rooms in one click
            </Heading>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex-1 flex items-center justify-between rounded-lg border border-lp-line bg-lp-bg px-4 py-3">
                <span className="font-mono text-sm tracking-[0.2em] text-lp-text">K7Q2-X9</span>
                <span className="font-mono text-[11px] text-lp-muted">room code</span>
              </div>
              <div className="px-4 py-3 rounded-lg bg-paper text-white text-sm font-medium">Join</div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex -space-x-2">
                {['A', 'L', 'G', 'K'].map((c) => (
                  <span key={c} className="w-7 h-7 rounded-full bg-paper text-white text-[10px] font-mono flex items-center justify-center ring-2 ring-white">
                    {c}
                  </span>
                ))}
              </div>
              <span className="text-xs text-lp-muted">participants join with the code</span>
            </div>
          </div>

          <div data-card className={`${card} lg:col-span-3`}>
            <p className={eyebrow}>Judge</p>
            <Heading body="Each problem sets its own time and memory limits. Submissions are compiled and run with those limits enforced.">
              Resource limits that are actually enforced
            </Heading>
            <div className="mt-6 space-y-4">
              <Limit label="TIME LIMIT" value="1000 ms" pct={42} />
              <Limit label="MEMORY LIMIT" value="256 MB" pct={64} />
              <Limit label="PROCESSES" value="64 max" pct={25} />
            </div>
          </div>

          <div data-card className={`${card} lg:col-span-2`}>
            <p className={eyebrow}>Editor</p>
            <Heading body="The editor engine behind VS Code, in your browser. Syntax highlighting, bracket matching, no install.">
              Monaco, built in
            </Heading>
            <div className="mt-5 rounded-lg bg-[#0e0e0e] p-3 font-mono text-[11px] leading-5 text-[#e6edf3]">
              <div><span className="text-[#ff7b72]">int</span> <span className="text-[#d2a8ff]">main</span>() {'{'}</div>
              <div className="pl-3"><span className="text-[#79c0ff]">cout</span> &lt;&lt; <span className="text-[#a5d6ff]">&quot;hi&quot;</span>;</div>
              <div>{'}'}</div>
            </div>
          </div>

          <div data-card className={`${card} lg:col-span-2`}>
            <p className={eyebrow}>Testing</p>
            <Heading body="Run checks the visible samples. Submit judges against every case, hidden ones included.">
              Run vs. Submit
            </Heading>
            <div className="mt-5 grid grid-cols-2 gap-2 text-center font-mono text-[11px]">
              <div className="rounded-lg border border-lp-line py-3">
                <div className="text-base font-semibold text-lp-text">2</div>
                <div className="text-lp-muted">samples</div>
              </div>
              <div className="rounded-lg border border-dashed border-paper/30 py-3">
                <div className="text-base font-semibold text-lp-text">🔒︎ ?</div>
                <div className="text-lp-muted">hidden</div>
              </div>
            </div>
          </div>

          <div data-card className={`${card} lg:col-span-2`}>
            <p className={eyebrow}>Standings</p>
            <Heading body="See where everyone stands in the room.">Live standings</Heading>
            <div className="mt-5 rounded-lg border border-lp-line overflow-hidden font-mono text-[11px]">
              {STANDINGS.map(([rank, name, solved, time]) => (
                <div
                  key={rank}
                  className={`grid grid-cols-[1.2rem_1fr_auto_auto] gap-3 px-3 py-1.5 border-b border-lp-line last:border-0 ${
                    name === 'you' ? 'bg-lp-accent/10 text-lp-text font-semibold' : 'text-lp-text/80'
                  }`}
                >
                  <span className="text-lp-muted">{rank}</span>
                  <span>{name}</span>
                  <span>{solved}</span>
                  <span className="text-lp-muted">{time}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-lp-muted font-mono">example data</p>
          </div>

          <div data-card className={`${card} lg:col-span-6`}>
            <div className="flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
              <div className="max-w-md">
                <p className={eyebrow}>Verdicts</p>
                <Heading body="Know exactly what went wrong: the judge reports a specific verdict for every submission.">
                  Precise feedback, every time
                </Heading>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {VERDICTS.map(([name, cls]) => (
                  <span key={name} className={`font-mono text-xs px-3 py-1.5 rounded-full border ${cls}`}>
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
