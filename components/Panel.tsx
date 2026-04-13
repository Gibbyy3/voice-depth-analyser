import type { ReactNode } from "react";

type PanelProps = {
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
};

export function Panel({ title, eyebrow, children, className = "" }: PanelProps) {
  return (
    <section
      className={`rounded-[28px] border border-white/70 bg-white/75 p-6 shadow-panel backdrop-blur-xl ${className}`}
    >
      {(title || eyebrow) && (
        <div className="mb-5 space-y-1">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              {eyebrow}
            </p>
          ) : null}
          {title ? <h2 className="text-xl font-semibold text-ink">{title}</h2> : null}
        </div>
      )}
      {children}
    </section>
  );
}
