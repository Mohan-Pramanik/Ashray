import { ArchMark } from './Logo';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid overflow-hidden rounded-[2rem] border border-line bg-chalk shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="on-ink relative hidden overflow-hidden bg-ink p-10 text-wash lg:flex lg:flex-col lg:justify-between">
          <div className="jaali pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
          <div className="relative">
            <ArchMark size={40} />
            <p className="mt-8 font-display text-4xl leading-tight">Every journey needs a place to land.</p>
            <p className="mt-4 max-w-xs leading-7 text-wash/70">
              Ashray connects guests with hosts who open their homes with care.
            </p>
          </div>
          <div className="relative mt-16 flex items-end justify-center gap-3" aria-hidden="true">
            <div className="h-28 w-20 rounded-t-full bg-peacock" />
            <div className="h-44 w-24 rounded-t-full bg-marigold" />
            <div className="h-32 w-20 rounded-t-full bg-peacock" />
          </div>
        </aside>

        <section className="px-6 py-10 sm:px-12 sm:py-14">
          <div className="mx-auto max-w-md">
            <h1 className="font-display text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
