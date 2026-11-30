import Image from "next/image";
import { cn } from "@/lib/utils";
import { images } from "@/content/images";

type Slot = keyof typeof images;

/**
 * Affiche la photo configurée pour l'emplacement, ou un visuel graphique
 * de marque (lignes dorées sur bleu nuit) en l'absence de photo.
 */
export function Visual({ slot, className, priority, label }: { slot: Slot; className?: string; priority?: boolean; label?: string }) {
  const img = images[slot];
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-navy", className)}>
      {img.src ? (
        <Image src={img.src} alt={img.alt} fill priority={priority} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      ) : (
        <BrandPattern label={label} />
      )}
      <div aria-hidden className="pointer-events-none absolute inset-3 rounded-md border border-gold/30" />
    </div>
  );
}

function BrandPattern({ label }: { label?: string }) {
  return (
    <div className="absolute inset-0" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 600">
        <defs>
          <radialGradient id="glow" cx="70%" cy="20%" r="80%">
            <stop offset="0" stopColor="#1f3050" />
            <stop offset="1" stopColor="#101E35" />
          </radialGradient>
        </defs>
        <rect width="600" height="600" fill="url(#glow)" />
        <g fill="none" stroke="#D4AF67" strokeOpacity="0.22">
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx="460" cy="140" r={60 + i * 55} />
          ))}
        </g>
        <g stroke="#D4AF67" strokeOpacity="0.35">
          <line x1="80" y1="0" x2="80" y2="600" />
          <line x1="0" y1="470" x2="600" y2="470" />
        </g>
        <text x="300" y="345" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="150" fontWeight="600" fill="#D4AF67" fillOpacity="0.9">JE</text>
      </svg>
      {label && (
        <p className="absolute bottom-8 left-8 right-8 font-display text-xl text-ivory/85 sm:text-2xl">{label}</p>
      )}
    </div>
  );
}
