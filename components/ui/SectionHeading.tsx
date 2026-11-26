interface SectionHeadingProps {
  id: string;
  kicker: string;
  title: string;
  sub?: string;
  align?: "center" | "left";
}

export function SectionHeading({ id, kicker, title, sub, align = "center" }: SectionHeadingProps) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="font-script text-2xl text-terracotta-deep sm:text-3xl">{kicker}</p>
      <h2 id={id} className="mt-1 font-display text-3xl font-semibold leading-tight text-plum sm:text-[2.6rem]">
        {title}
      </h2>
      {sub && <p className="mt-3 text-plum-soft">{sub}</p>}
    </div>
  );
}
