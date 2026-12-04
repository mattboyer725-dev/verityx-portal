import { useId } from "react";
import { cn } from "@/lib/cn";

/** VerityX Sovereign v5.3 mark: the green hexagonal sentinel sigil around a royal-purple target and green core. Master lockup: public/brand/verityx-sovereign-v5.3.svg */
export function VxMark({ className, title }: { className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const royal = `vx-royal-${uid}`;
  const core = `vx-core-${uid}`;
  return (
    <svg
      className={cn("vx-mark", className)}
      viewBox="110 65 290 290"
      fill="none"
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <radialGradient id={royal} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7E1CD4" />
          <stop offset="72%" stopColor="#6A0DAD" />
          <stop offset="100%" stopColor="#4B0780" />
        </radialGradient>
        <radialGradient id={core} cx="45%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#7CFF9E" />
          <stop offset="55%" stopColor="#00FF41" />
          <stop offset="100%" stopColor="#00C832" />
        </radialGradient>
      </defs>
      <rect x="110" y="65" width="290" height="290" rx="22" fill="#050505" />
      <g stroke="#00FF41" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="255,72 374.5,141 374.5,279 255,348 135.5,279 135.5,141" strokeWidth="8.5" />
        <circle cx="255" cy="210" r="82" strokeWidth="4.5" />
        <polygon points="255,112 340,260 170,260" strokeWidth="4.5" />
        <polygon points="255,308 170,160 340,160" strokeWidth="4.5" />
        <g strokeWidth="3.5">
          <line x1="255" y1="72" x2="255" y2="166" />
          <line x1="255" y1="254" x2="255" y2="348" />
          <line x1="135.5" y1="141" x2="217" y2="188" />
          <line x1="293" y1="232" x2="374.5" y2="279" />
          <line x1="374.5" y1="141" x2="293" y2="188" />
          <line x1="217" y1="232" x2="135.5" y2="279" />
        </g>
      </g>
      <circle cx="255" cy="210" r="44" fill={`url(#${royal})`} stroke="#8B2CF5" strokeWidth="2.5" />
      <circle cx="255" cy="210" r="22" fill="#050505" stroke="#00FF41" strokeWidth="2" />
      <circle cx="255" cy="210" r="17" fill={`url(#${core})`} />
    </svg>
  );
}

export function VxWordmark({
  name = "VerityX",
  className,
  markClassName,
}: {
  name?: string;
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("vx-wordmark", className)}>
      <VxMark className={markClassName} title={name} />
      <span className="vx-wordmark-name">{name}</span>
    </span>
  );
}
