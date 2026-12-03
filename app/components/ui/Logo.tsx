
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showSupplier?: boolean;
  variant?: "default" | "light";
}

export function Logo({
  className,
  showSupplier = true,
  variant = "default",
}: LogoProps) {
  const textColor =
    variant === "light" ? "text-white" : "text-neutral-900";

  const subtextColor =
    variant === "light" ? "text-neutral-400" : "text-neutral-500";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative w-12 h-12 shrink-0">
        <Image
          src="/assets/img/Krownbraids Crowned Beauty Logo.png"
          alt="KrownBraids Crowned Beauty Logo"
          fill
          priority
          sizes="48px"
          className="object-contain"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span className={cn("font-bold text-xl tracking-tight", textColor)}>
          KrownBraids
        </span>

        {showSupplier && (
          <span
            className={cn(
              "text-[10px] font-medium tracking-wider uppercase mt-0.5",
              subtextColor
            )}
          >
            Supplier Platform
          </span>
        )}
      </div>
    </div>
  );
}
