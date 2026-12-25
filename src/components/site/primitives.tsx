import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[14px] font-semibold text-brand", className)}>{children}</p>;
}

export function SectionHeading({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h2 className="text-[36px] leading-[1.02] font-normal tracking-[-0.035em] text-ink sm:text-[56px]">{title}</h2>
      {lead && <p className="mt-4 text-[17px] leading-relaxed text-body">{lead}</p>}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <li className="bg-hover px-3 py-2 text-[14px] leading-none text-ink">{children}</li>;
}

const buttonBase =
  "pixel-corners pixel-flood inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden px-6 text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none";

export const buttonStyles = {
  primary: cn(buttonBase, "bg-ink text-white"),
  secondary: cn(buttonBase, "bg-hover text-ink hover:text-white focus-visible:text-white"),
};

type ButtonLinkProps = ComponentProps<"a"> & { variant?: keyof typeof buttonStyles };

/** Anchor styled as a button. Internal paths go through next/link. */
export function ButtonLink({ variant = "primary", className, href = "#", ...props }: ButtonLinkProps) {
  const classes = cn(buttonStyles[variant], className);
  const internal = href.startsWith("/") && !props.download;
  if (internal) return <Link href={href} className={classes} {...props} />;
  return <a href={href} className={classes} {...props} />;
}
