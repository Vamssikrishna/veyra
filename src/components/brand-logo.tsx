import Link from "next/link";

/** Minimal bike / two-wheeler mark — uses currentColor for theme-aware strokes */
export function BikeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 56 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="13" cy="26" r="8.25" stroke="currentColor" strokeWidth="2.25" />
      <circle cx="43" cy="26" r="8.25" stroke="currentColor" strokeWidth="2.25" />
      <path
        d="M13 26 L26 11 H36 L43 26"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 11 L22 5 H30 L26 11"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 11 L43 26"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MARK_BOX: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 w-9 min-h-9 min-w-9 rounded-xl",
  md: "h-11 w-11 min-h-11 min-w-11 rounded-2xl",
  lg: "h-12 w-12 min-h-12 min-w-12 rounded-2xl",
};

const MARK_ICON: Record<"sm" | "md" | "lg", string> = {
  sm: "h-[18px] w-[28px]",
  md: "h-[22px] w-[34px]",
  lg: "h-[26px] w-[40px]",
};

/**
 * Logo badge: electric-yellow tile + dark bike in both themes (Rapido-style readability).
 * Dark mode adds a slightly stronger glow so the mark doesn’t disappear on near-black headers.
 */
export function BrandLogoMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center bg-[var(--brand)] text-[#0a0a0b] shadow-[0_10px_36px_rgba(232,255,90,0.22)] ring-1 ring-black/[0.06] dark:text-[#0a0a0b] dark:shadow-[0_12px_44px_rgba(232,255,90,0.30)] dark:ring-white/10 ${MARK_BOX[size]} ${className ?? ""}`}
    >
      <BikeIcon className={MARK_ICON[size]} />
    </span>
  );
}

export function BrandLogoLink({
  href = "/",
  size = "md",
  className,
  showTagline = false,
  variant = "default",
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showTagline?: boolean;
  /** Use on fixed dark surfaces (e.g. auth hero column) so the wordmark stays light when global theme is light */
  variant?: "default" | "onDark";
}) {
  const word =
    variant === "onDark"
      ? "text-white"
      : "text-[#0a0a0b] dark:text-white";
  const tag =
    variant === "onDark"
      ? "text-neutral-400"
      : "text-neutral-500 sm:block dark:text-neutral-400";

  return (
    <Link href={href} className={`group flex shrink-0 items-center gap-3 ${className ?? ""}`}>
      <BrandLogoMark
        size={size}
        className="transition duration-300 group-hover:scale-[1.04] group-hover:shadow-[0_14px_48px_rgba(232,255,90,0.38)]"
      />
      <span className="leading-tight">
        <span className={`block text-lg font-black tracking-tight sm:text-xl ${word}`}>
          Veyra
        </span>
        {showTagline ? (
          <span className={`hidden text-[10px] font-bold uppercase tracking-[0.28em] sm:block ${tag}`}>
            Rent · Deliver · Track
          </span>
        ) : null}
      </span>
    </Link>
  );
}
