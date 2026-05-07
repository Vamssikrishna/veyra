import { BikeIcon } from "@/components/brand-logo";

/**
 * Decorative slow horizontal cruise — sits behind main UI (body stacks z-10 content above).
 */
export function AmbientBikeRide() {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-8 z-[2] flex h-16 items-center md:bottom-12"
      aria-hidden
    >
      <div className="bike-cruise-wrap absolute left-0 flex items-center">
        <BikeIcon className="h-11 w-[4.5rem] text-[#0a0a0b] opacity-[0.14] drop-shadow-sm dark:text-[var(--brand)] dark:opacity-[0.22]" />
      </div>
    </div>
  );
}
