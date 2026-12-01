"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Carte OpenStreetMap chargée uniquement à la demande du visiteur :
 * aucune requête vers un service tiers (ni transmission d'adresse IP) tant qu'il ne l'a pas demandé.
 */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-80 w-full bg-navy">
      {loaded ? (
        <iframe title={title} src={src} className="h-full w-full" referrerPolicy="no-referrer" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <MapPin className="size-8 text-gold" aria-hidden />
          <p className="max-w-sm text-sm text-ivory/80">Afficher la carte charge un contenu externe (OpenStreetMap), qui reçoit votre adresse IP.</p>
          <Button variant="gold" onClick={() => setLoaded(true)}>Afficher la carte d&apos;Abidjan</Button>
        </div>
      )}
    </div>
  );
}
