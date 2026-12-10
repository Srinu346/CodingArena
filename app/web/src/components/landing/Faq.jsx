const ITEMS = [
  ['Which languages are supported?', 'C++ today. The judge compiles with g++ and runs the binary against each test case.'],
  ['What are hidden test cases?', 'When you create a problem you can mark test cases as hidden. Run only uses the visible samples; Submit judges against all of them, so you can’t pass by special-casing the samples.'],
  ['How is submitted code isolated?', 'Each submission is compiled and run with enforced time, memory and process limits. The judge runs as its own service, separate from the API.'],
  ['How do people join a contest?', 'The creator shares the room code. Anyone with an account can join with it and start solving.'],
  ['Where is the source?', 'It’s public on GitHub: the API, the judge and this web app, in one repository.'],
];

export default function Faq() {
  return (
    <section id="faq" className="border-t border-lp-line">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lp-accent">FAQ</p>
        <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-lp-text">Questions, answered.</h2>
        <div className="mt-10 divide-y divide-lp-line border-y border-lp-line">
          {ITEMS.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex items-center justify-between gap-6 cursor-pointer list-none font-medium text-lp-text [&::-webkit-details-marker]:hidden">
                {q}
                <span className="shrink-0 w-6 h-6 rounded-full border border-lp-line flex items-center justify-center text-lp-muted transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-lp-muted leading-relaxed pr-10">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
