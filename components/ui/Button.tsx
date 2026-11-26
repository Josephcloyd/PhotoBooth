import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg" | "sm";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.97]";

const VARIANTS: Record<Variant, string> = {
  primary:
    "sparkle bg-terracotta-deep text-cream shadow-[0_8px_20px_-8px_rgb(168_67_46/0.7)] hover:-translate-y-0.5 hover:bg-[#953a27] hover:shadow-[0_12px_26px_-10px_rgb(168_67_46/0.8)]",
  secondary:
    "sparkle border-2 border-plum/80 bg-paper text-plum hover:-translate-y-0.5 hover:border-plum hover:bg-rose-soft/60",
  ghost: "text-plum underline-offset-4 hover:bg-plum/5 hover:underline",
};

const SIZES: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

interface ButtonLinkProps extends Omit<ComponentProps<typeof Link>, "className"> {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({ variant = "primary", size = "md", className = "", children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "primary", size = "md", className = "", type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />;
}
