import Image from "next/image";
import type { ServiceCategory } from "@/content/services";
import { serviceImages } from "@/content/images";
import { cn } from "@/lib/utils";

const G = "#D4AF67";

/** Scènes vectorielles (or sur bleu nuit), une par prestation. */
const scenes: Record<ServiceCategory, React.ReactNode> = {
  assistance_administrative: (
    <g fill="none" stroke={G} strokeWidth="2" strokeLinejoin="round">
      <rect x="150" y="62" width="96" height="124" rx="4" opacity=".35" />
      <rect x="162" y="52" width="96" height="124" rx="4" opacity=".6" />
      <rect x="174" y="42" width="96" height="124" rx="4" fill="#132138" />
      {[66, 82, 98, 114].map((y) => <line key={y} x1="188" y1={y} x2={y === 114 ? 228 : 256} y2={y} opacity=".7" />)}
      <circle cx="244" cy="146" r="16" fill="#101E35" />
      <path d="m236 146 6 6 10-12" strokeWidth="2.5" />
      <path d="M96 150h44l8 10h56v40H96z" opacity=".5" />
    </g>
  ),
  mise_en_relation: (
    <g fill="none" stroke={G} strokeWidth="2">
      {([[200, 120, 18], [120, 70, 11], [290, 64, 11], [100, 170, 10], [300, 174, 12], [210, 200, 8], [170, 40, 7]] as const).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i === 0 ? "#132138" : "none"} opacity={i === 0 ? 1 : 0.75} />
      ))}
      <g opacity=".45">
        <path d="M184 110 130 77M216 110l63-38M184 132l-74 32M218 132l70 36M202 138l6 54M192 104l-18-56" />
        <path d="M131 70h148M110 170h178" strokeDasharray="4 6" />
      </g>
      <path d="M192 120h16M200 112v16" strokeWidth="2.5" />
    </g>
  ),
  pret_bancaire: (
    <g fill="none" stroke={G} strokeWidth="2" strokeLinejoin="round">
      <path d="M120 86 200 44l80 42z" fill="#132138" />
      {[136, 168, 200, 232, 264].map((x) => <line key={x} x1={x} y1="96" x2={x} y2="164" opacity=".75" />)}
      <path d="M116 92h168M110 172h180M104 184h192" />
      <g opacity=".7">
        <ellipse cx="312" cy="190" rx="22" ry="7" />
        <path d="M290 190v-10M334 190v-10" />
        <ellipse cx="312" cy="180" rx="22" ry="7" fill="#101E35" />
        <ellipse cx="312" cy="170" rx="22" ry="7" fill="#101E35" />
      </g>
    </g>
  ),
  coaching: (
    <g fill="none" stroke={G} strokeWidth="2" strokeLinejoin="round">
      <path d="M100 196h220" opacity=".5" />
      {([[120, 160], [160, 136], [200, 116], [240, 90]] as const).map(([x, y]) => <rect key={x} x={x} y={y} width="24" height={196 - y} opacity=".65" />)}
      <path d="m112 150 50-30 38-14 52-42" strokeWidth="2.5" />
      <path d="m238 62 18 0 0 18" strokeWidth="2.5" />
      <circle cx="300" cy="96" r="30" opacity=".5" />
      <circle cx="300" cy="96" r="18" opacity=".7" />
      <circle cx="300" cy="96" r="6" fill={G} />
    </g>
  ),
  solutions_digitales: (
    <g fill="none" stroke={G} strokeWidth="2">
      <rect x="160" y="70" width="80" height="80" rx="8" fill="#132138" />
      <rect x="178" y="88" width="44" height="44" rx="3" opacity=".7" />
      {[90, 110, 130].map((v) => (
        <g key={v} opacity=".55">
          <path d={`M160 ${v}h-30M240 ${v}h30M${v + 90} 70v-26M${v + 90} 150v26`} />
          <circle cx="126" cy={v} r="3" fill={G} /><circle cx="274" cy={v} r="3" fill={G} />
        </g>
      ))}
      <path d="m192 104-8 6 8 6M208 104l8 6-8 6" strokeWidth="2.5" />
      <text x="200" y="210" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="700" letterSpacing="4" fill={G} stroke="none">BIG ITI</text>
    </g>
  ),
  ressources_humaines: (
    <g fill="none" stroke={G} strokeWidth="2">
      {([[150, 0.55], [250, 0.55], [200, 1]] as const).map(([x, o]) => (
        <g key={x} opacity={o}>
          <circle cx={x} cy={x === 200 ? 88 : 100} r={x === 200 ? 20 : 15} fill={x === 200 ? "#132138" : "none"} />
          <path d={x === 200 ? "M164 160c4-26 18-38 36-38s32 12 36 38" : `M${x - 26} 158c3-20 14-30 26-30s23 10 26 30`} />
        </g>
      ))}
      <rect x="138" y="172" width="124" height="34" rx="4" opacity=".7" />
      <path d="M152 189h40M210 183h36M210 195h24" opacity=".6" />
    </g>
  ),
  abonnement_mensuel: (
    <g fill="none" stroke={G} strokeWidth="2">
      <rect x="132" y="56" width="136" height="128" rx="6" fill="#132138" />
      <path d="M132 84h136M164 46v18M236 46v18" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
        <rect key={`${r}${c}`} x={146 + c * 23} y={96 + r * 21} width="16" height="13" rx="2" opacity={(r * 5 + c) % 4 === 0 ? 1 : 0.35} fill={(r * 5 + c) % 4 === 0 ? G : "none"} />
      )))}
      <path d="M300 112a40 40 0 1 1-12-28" opacity=".7" />
      <path d="m290 72-2 14 14 0" opacity=".7" />
    </g>
  ),
  prestation_carte: (
    <g fill="none" stroke={G} strokeWidth="2" strokeLinejoin="round">
      <path d="M150 44h100v148l-12-8-13 8-13-8-12 8-13-8-12 8-13-8-12 8z" fill="#132138" />
      {[70, 90, 110, 130].map((y) => (
        <g key={y} opacity=".7"><circle cx="168" cy={y} r="3" fill={G} /><path d={`M180 ${y}h${y === 130 ? 30 : 52}`} /></g>
      ))}
      <path d="M168 156h64" strokeWidth="2.5" />
      <path d="m276 84 30 30-34 34-30-30V84z" opacity=".6" />
      <circle cx="258" cy="100" r="4" opacity=".6" />
    </g>
  ),
};

export function ServiceIllustration({ category, className, alt }: { category: ServiceCategory; className?: string; alt: string }) {
  const photo = serviceImages[category];
  return (
    <div className={cn("relative overflow-hidden bg-navy", className)}>
      {photo ? (
        <Image src={photo} alt={alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 480px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>
          <defs>
            <radialGradient id={`bg-${category}`} cx="75%" cy="15%" r="90%">
              <stop offset="0" stopColor="#1f3050" />
              <stop offset="1" stopColor="#0d182b" />
            </radialGradient>
          </defs>
          <rect width="400" height="240" fill={`url(#bg-${category})`} />
          <g stroke={G} strokeOpacity=".08" fill="none">
            <circle cx="340" cy="30" r="90" /><circle cx="340" cy="30" r="140" />
          </g>
          {scenes[category]}
        </svg>
      )}
    </div>
  );
}
