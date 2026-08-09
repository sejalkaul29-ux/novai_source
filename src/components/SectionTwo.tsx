import { ChevronRight } from 'lucide-react';
import Reveal from './Reveal';

const CAPABILITIES = [
  {
    index: '01',
    title: 'Real-time vision',
    body: 'Reads context as it happens and surfaces what matters before you ask.',
  },
  {
    index: '02',
    title: 'Layered insight',
    body: 'Moves from rough outline to sharp output without losing the thread.',
  },
  {
    index: '03',
    title: 'Adaptive speed',
    body: 'Learns your cadence and tightens every pass as you work.',
  },
];

export default function SectionTwo() {
  return (
    <section className="min-h-screen supports-[height:100svh]:min-h-[100svh] flex flex-col justify-between px-5 pt-24 pb-12 sm:px-8 sm:pt-28 md:px-12 md:pb-16">
      {/* Top row */}
      <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
        <Reveal delay={120}>
          <span className="inline-block border-l-2 border-white bg-white/15 px-3 py-1.5 backdrop-blur-md font-mono text-[11px] uppercase tracking-[0.15em]">
            Insight On Demand
          </span>
        </Reveal>

        <Reveal delay={220} className="max-w-sm sm:text-right">
          <p className="text-lg sm:text-xl leading-relaxed text-white drop-shadow-md">
            Our AI doesn&apos;t just respond — it interprets, sharpens, and delivers the signal
            you need.
          </p>
        </Reveal>
      </div>

      {/* Bottom area */}
      <div className="flex flex-1 flex-col justify-end gap-12 md:flex-row md:items-end md:justify-between md:gap-16">
        <div className="max-w-xl">
          <Reveal delay={180} as="h2">
            <span className="block text-5xl sm:text-6xl lg:text-7xl font-normal leading-[1.05] tracking-tight text-white drop-shadow-lg">
              Learn to see
              <br />
              brilliantly.
            </span>
          </Reveal>

          <Reveal delay={320}>
            <p className="mt-6 max-w-md text-sm sm:text-base text-white/80 drop-shadow-md">
              From the first sketch to the final render, Nova turns raw intent into decisions your
              team can act on — quietly, precisely, at speed.
            </p>
          </Reveal>

          <Reveal delay={420}>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-medium text-black transition-colors duration-300 hover:bg-white/85"
              >
                Run the demo
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                className="rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-5 py-2.5 text-xs sm:text-sm transition-colors duration-300 hover:bg-white/20"
              >
                Free consultation
              </button>
            </div>
          </Reveal>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-5 sm:px-6">
          {CAPABILITIES.map((cap, i) => (
            <Reveal
              key={cap.index}
              delay={300 + i * 110}
              className={`group flex gap-5 py-5 ${
                i < CAPABILITIES.length - 1 ? 'border-b border-white/15' : ''
              }`}
            >
              <span className="font-mono text-[11px] tracking-[0.15em] text-white/55">
                {cap.index}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-medium text-white">{cap.title}</span>
                  <ChevronRight
                    size={16}
                    className="text-white/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{cap.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
