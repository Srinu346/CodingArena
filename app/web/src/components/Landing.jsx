import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EditorDemo from './landing/EditorDemo';
import Faq from './landing/Faq';
import Features from './landing/Features';
import { gsap, ScrollTrigger, SplitText, useGSAP } from './landing/gsap';
import Pipeline from './landing/Pipeline';

const REPO = 'https://github.com/Srinu346/CodingArena';
const STACK = ['React', 'Express', 'BullMQ', 'Redis', 'PostgreSQL', 'Prisma', 'Monaco'];
const TICKER = [
  ['Accepted', 'text-lp-accent'],
  ['Wrong Answer', 'text-danger'],
  ['Time Limit Exceeded', 'text-[#a86a00]'],
  ['Compilation Error', 'text-lp-text'],
  ['Runtime Error', 'text-danger'],
];

const primary =
  'inline-flex items-center justify-center gap-2 bg-paper text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity will-change-transform';
const secondary =
  'inline-flex items-center justify-center gap-2 border border-lp-line bg-white text-lp-text rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-black/[0.03] transition-colors will-change-transform';

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight text-sm text-lp-text">
      <span className="w-7 h-7 rounded-lg bg-paper text-white flex items-center justify-center font-mono text-[11px]">
        {'</>'}
      </span>
      CODING ARENA
    </Link>
  );
}

export default function Landing() {
  const root = useRef(null);
  const { user, loading } = useAuth();
  const signedIn = !loading && user;
  const cta = signedIn ? '/home' : '/login?mode=register';

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        /* ---- hero intro ---- */
        const title = new SplitText(q('[data-hero-title]')[0], { type: 'lines,words', mask: 'lines' });
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from(q('[data-nav]'), { y: -24, opacity: 0, duration: 0.7 })
          .from(title.words, { yPercent: 115, duration: 0.95, stagger: 0.07 }, '-=0.4')
          .from(q('[data-hero-copy]'), { y: 20, opacity: 0, duration: 0.7 }, '-=0.55')
          .from(q('[data-hero-cta] > *'), { y: 16, opacity: 0, stagger: 0.08, duration: 0.6 }, '-=0.5')
          .from(q('[data-hero-stack] span'), { y: 8, opacity: 0, stagger: 0.04, duration: 0.4 }, '-=0.35')
          .from(q('[data-hero-card]'), { y: 70, opacity: 0, duration: 1.2, ease: 'power4.out' }, 0.35);

        /* ---- hero parallax glow + scroll progress bar ---- */
        gsap.to(q('[data-glow]'), {
          yPercent: 35,
          ease: 'none',
          scrollTrigger: { trigger: q('[data-hero]')[0], start: 'top top', end: 'bottom top', scrub: true },
        });
        const setProgress = gsap.quickSetter(q('[data-progress]')[0], 'scaleX');
        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => setProgress(self.progress) });

        /* ---- marquee that speeds up with scroll velocity ---- */
        const marquee = gsap.to(q('[data-marquee]')[0], { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
        let bump;
        ScrollTrigger.create({
          onUpdate: (self) => {
            const boost = Math.min(Math.abs(self.getVelocity()) / 250, 8);
            bump?.kill();
            bump = gsap
              .timeline()
              .to(marquee, { timeScale: 1 + boost, duration: 0.25, ease: 'power2.out' })
              .to(marquee, { timeScale: 1, duration: 1.4, ease: 'power2.inOut' });
          },
        });

        /* ---- statement: words light up as you scroll ---- */
        const statement = new SplitText(q('[data-statement]')[0], { type: 'words' });
        gsap.fromTo(
          statement.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.12,
            ease: 'none',
            scrollTrigger: { trigger: q('[data-statement]')[0], start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        );

        /* ---- closing card ---- */
        gsap.from(q('[data-cta-card]'), {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('[data-cta-card]')[0], start: 'top 88%', once: true },
        });

        /* ---- mouse-driven effects (fine pointers only) ---- */
        const cleanups = [];
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const hero = q('[data-hero]')[0];
          const tilt = q('[data-tilt]')[0];
          gsap.set(tilt, { transformPerspective: 1200 });
          const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.7, ease: 'power3' });
          const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.7, ease: 'power3' });
          const move = (e) => {
            const r = hero.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 9);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          hero.addEventListener('pointermove', move);
          hero.addEventListener('pointerleave', leave);
          cleanups.push(() => {
            hero.removeEventListener('pointermove', move);
            hero.removeEventListener('pointerleave', leave);
          });

          q('[data-magnetic]').forEach((el) => {
            const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
            const onMove = (e) => {
              const r = el.getBoundingClientRect();
              xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
              yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
            };
            const onLeave = () => {
              xTo(0);
              yTo(0);
            };
            el.addEventListener('pointermove', onMove);
            el.addEventListener('pointerleave', onLeave);
            cleanups.push(() => {
              el.removeEventListener('pointermove', onMove);
              el.removeEventListener('pointerleave', onLeave);
            });
          });
        }

        return () => cleanups.forEach((fn) => fn());
      });

      // fonts change text metrics, which moves every trigger
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="min-h-screen bg-lp-bg text-lp-text selection:bg-paper selection:text-white">
      <div
        data-progress
        className="fixed top-0 left-0 right-0 h-[2px] bg-lp-accent origin-left z-30"
        style={{ transform: 'scaleX(0)' }}
      />

      <header data-nav className="sticky top-0 z-20 border-b border-lp-line bg-lp-bg/75 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              ['Features', '#features'],
              ['How it works', '#how'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <a key={href} href={href} className="hidden md:block text-sm text-lp-muted hover:text-lp-text transition-colors px-3 py-2">
                {label}
              </a>
            ))}
            <a href={REPO} className="hidden sm:block text-sm text-lp-muted hover:text-lp-text transition-colors px-3 py-2">
              GitHub
            </a>
            {signedIn ? (
              <Link to="/home" className={primary}>
                Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-lp-text px-3 py-2 hover:opacity-60 transition-opacity">
                  Log in
                </Link>
                <Link to="/login?mode=register" className={primary}>
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* hero */}
        <section data-hero className="relative overflow-hidden">
          <div className="lp-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div
            data-glow
            className="absolute -top-40 right-0 w-[900px] h-[700px] pointer-events-none bg-[radial-gradient(closest-side,rgba(26,127,70,0.12),transparent)]"
            aria-hidden="true"
          />
          <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 lg:pt-28 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-16 items-center">
            <div>
              <h1
                data-hero-title
                className="mt-7 text-5xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-[-0.04em] leading-[1.02] text-lp-text"
              >
                Host coding contests.
                <br />
                <span className="text-lp-accent">Judge them instantly.</span>
              </h1>

              <p data-hero-copy className="mt-6 text-lg text-lp-muted max-w-lg leading-relaxed">
                Spin up a room, share the code, and let everyone solve in the browser. Submissions run through a
                queued, resource-limited judge and come back with a precise verdict.
              </p>

              <div data-hero-cta className="mt-9 flex flex-wrap gap-3">
                <Link data-magnetic to={cta} className={`${primary} !px-6 !py-3 !text-[15px]`}>
                  {signedIn ? 'Go to dashboard' : 'Start competing'}
                  <span aria-hidden="true">→</span>
                </Link>
                <a data-magnetic href="#how" className={`${secondary} !px-6 !py-3 !text-[15px]`}>
                  See how it works
                </a>
              </div>

              <div data-hero-stack className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-lp-muted">
                <span className="uppercase tracking-[0.14em]">Built with</span>
                {STACK.map((s) => (
                  <span key={s} className="text-lp-text/75">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div data-hero-card>
              <div data-tilt>
                <EditorDemo />
              </div>
              <p className="mt-4 text-center font-mono text-[11px] text-lp-muted">
                A live loop of the real flow: write, submit, judge.
              </p>
            </div>
          </div>
        </section>

        {/* verdict ticker */}
        <div className="border-y border-lp-line bg-white overflow-hidden py-4" aria-hidden="true">
          <div data-marquee className="flex w-max whitespace-nowrap font-mono text-sm uppercase tracking-[0.14em]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0">
                {[...TICKER, ...TICKER].map(([name, cls], i) => (
                  <span key={`${copy}-${i}`} className={`px-8 flex items-center gap-8 ${cls}`}>
                    {name}
                    <span className="text-lp-muted/50">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <Pipeline />
        <Features />

        {/* statement */}
        <section className="border-t border-lp-line">
          <div className="max-w-4xl mx-auto px-6 py-32 sm:py-40">
            <p
              data-statement
              className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15] text-lp-text"
            >
              Every contest starts with a room code, and ends with a verdict you can trust.
            </p>
          </div>
        </section>

        <Faq />

        {/* closing CTA */}
        <section className="px-6 pb-24">
          <div
            data-cta-card
            className="relative max-w-6xl mx-auto rounded-3xl border border-lp-line bg-lp-card px-8 py-20 text-center overflow-hidden"
          >
            <div className="lp-grid absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
            <div
              className="absolute inset-x-0 -bottom-40 h-80 pointer-events-none bg-[radial-gradient(closest-side,rgba(26,127,70,0.14),transparent)]"
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-lp-text">Ready for your first contest?</h2>
              <p className="mt-4 text-lp-muted max-w-md mx-auto">Create an account, open a room, and invite people with a code.</p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link data-magnetic to={cta} className={`${primary} !px-7 !py-3.5 !text-base`}>
                  {signedIn ? 'Go to dashboard' : 'Create your account'} <span aria-hidden="true">→</span>
                </Link>
                <a data-magnetic href={REPO} className={`${secondary} !px-7 !py-3.5 !text-base`}>
                  View source
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-lp-line">
        <div className="max-w-6xl mx-auto px-6 py-12 grid sm:grid-cols-[1.4fr_1fr_1fr] gap-10 text-sm">
          <div>
            <Logo />
            <p className="mt-4 text-lp-muted max-w-xs leading-relaxed">
              Collaborative competitive programming with a queued, resource-limited judge.
            </p>
          </div>
          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-lp-muted">Product</h4>
            <ul className="mt-4 space-y-2.5 text-lp-text">
              <li><a href="#features" className="hover:text-lp-muted transition-colors">Features</a></li>
              <li><a href="#how" className="hover:text-lp-muted transition-colors">How it works</a></li>
              <li><a href="#faq" className="hover:text-lp-muted transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-lp-muted">Project</h4>
            <ul className="mt-4 space-y-2.5 text-lp-text">
              <li><a href={REPO} className="hover:text-lp-muted transition-colors">GitHub</a></li>
              <li><Link to="/login" className="hover:text-lp-muted transition-colors">Log in</Link></li>
              <li><Link to="/login?mode=register" className="hover:text-lp-muted transition-colors">Sign up</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-lp-line">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between font-mono text-[11px] text-lp-muted">
            <span>© {new Date().getFullYear()} Coding Arena</span>
            <span>Made with React, Express and GSAP</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
