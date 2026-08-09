import { Hexagon } from 'lucide-react';
import Reveal from './Reveal';

const LINKS = [
  { label: 'Projects', badge: '6' },
  { label: 'About' },
  { label: 'Blog' },
  { label: 'Contact' },
];

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/15">
      <div className="flex items-center justify-between px-5 py-4 sm:px-8 md:px-12">
        <Reveal delay={0} className="flex items-center gap-2">
          <Hexagon size={24} strokeWidth={1.5} className="text-white" />
          <span className="text-lg sm:text-xl font-medium tracking-tight">novaai</span>
        </Reveal>

        <nav className="hidden md:flex items-center gap-8 lg:gap-10">
          {LINKS.map((link, i) => (
            <Reveal key={link.label} delay={100 + i * 100} as="span">
              <a
                href="#"
                className="inline-flex items-baseline gap-1 text-sm text-white/85 transition-colors duration-300 hover:text-white"
              >
                {link.label}
                {link.badge && (
                  <sup className="font-mono text-[10px] text-white/60">{link.badge}</sup>
                )}
              </a>
            </Reveal>
          ))}
        </nav>

        <Reveal delay={500}>
          <button
            type="button"
            className="rounded-md border border-white/20 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:px-5 sm:text-sm transition-colors duration-300 hover:bg-white/25"
          >
            Get Free Consultation
          </button>
        </Reveal>
      </div>
    </header>
  );
}
