import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Arcle logo: blue mark and wordmark, cropped from `public/Arcle Blue Logo.png`.
 * `inverse` (default) is the white wordmark for the dark top bar; pass `inverse={false}` on light backgrounds.
 * Size it by height, e.g. `className="h-10"`; width follows.
 */
export function Logo({ className, inverse = true, preload }: { className?: string; inverse?: boolean; preload?: boolean }) {
  return (
    <Image
      src={inverse ? "/arcle-logo-on-dark.png" : "/arcle-logo-on-light.png"}
      alt="Arcle"
      width={658}
      height={160}
      preload={preload}
      className={cn("h-6 w-auto select-none", className)}
    />
  );
}
