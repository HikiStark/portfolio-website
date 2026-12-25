import Link from "next/link";
import { cn } from "@/lib/utils";

// The official mark: an H in two halves, split by one diagonal cut. The left
// half is the right half turned by 180 degrees. Keep in sync with app/icon.svg.
export const RIGHT_HALF =
  "M29.96 3.25Q31.5 0 35.1 0H36.4Q40 0 40 3.6V36.4Q40 40 36.4 40H35.1Q31.5 40 29.96 36.75L26.37 29.21Q25.09 26.5 22.09 26.5H21.11Q18.91 26.5 19.86 24.51Z";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden className={cn("size-6 text-brand", className)}>
      <path d={RIGHT_HALF} />
      <path d={RIGHT_HALF} transform="rotate(180 20 20)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Hikmat Imanov, home" className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="size-[22px]" />
      <span className="text-[18px] font-medium tracking-[-0.02em] text-ink">Hikmat Imanov</span>
    </Link>
  );
}
