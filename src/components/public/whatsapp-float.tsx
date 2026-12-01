import { whatsappUrl } from "@/lib/site";
import { WhatsAppIcon } from "./whatsapp-icon";

/** Bouton flottant WhatsApp — affiché uniquement si un numéro est configuré. */
export function WhatsAppFloat() {
  const href = whatsappUrl();
  if (!href) return null;
  return (
    <aside aria-label="Contact rapide">
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous écrire sur WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-[#1f7a4d] text-white shadow-lg ring-4 ring-white/70 transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
    </aside>
  );
}
