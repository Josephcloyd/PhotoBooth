import type { ReactNode } from "react";

interface PageHeaderProps {
  kicker: string;
  title: string;
  children?: ReactNode;
}

export function PageHeader({ kicker, title, children }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-rose/20 blur-3xl" />
      <div className="relative mx-auto max-w-3xl px-4 pb-8 pt-14 text-center sm:px-6">
        <p className="font-script text-3xl text-terracotta-deep">{kicker}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-plum sm:text-5xl">{title}</h1>
        {children && <div className="mx-auto mt-4 max-w-xl text-lg text-plum-soft">{children}</div>}
      </div>
    </header>
  );
}
