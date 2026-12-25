import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[14px] font-semibold text-brand", className)}>{children}</p>;
}

export function SectionHeading({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="font-heading text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink sm:text-[38px]">
        {title}
      </h2>
      {lead && <p className="mt-3 text-[17px] leading-relaxed text-body">{lead}</p>}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-full border border-rule bg-surface px-3 py-1.5 text-[13.5px] leading-none text-body">
      {children}
    </li>
  );
}

const buttonBase =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export const buttonStyles = {
  primary: cn(buttonBase, "bg-ink text-white hover:bg-brand"),
  secondary: cn(buttonBase, "border border-line bg-surface text-ink hover:border-ink"),
};

type ButtonLinkProps = ComponentProps<"a"> & { variant?: keyof typeof buttonStyles };

/** Anchor styled as a button. Internal paths go through next/link. */
export function ButtonLink({ variant = "primary", className, href = "#", ...props }: ButtonLinkProps) {
  const classes = cn(buttonStyles[variant], className);
  const internal = href.startsWith("/") && !props.download;
  if (internal) return <Link href={href} className={classes} {...props} />;
  return <a href={href} className={classes} {...props} />;
}
