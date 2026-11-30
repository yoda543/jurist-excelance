import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 text-center">
      <Logo />
      <p className="mt-12 font-display text-7xl text-gold-700">404</p>
      <h1 className="mt-4 text-3xl">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm text-muted">La page que vous recherchez n&apos;existe pas ou a été déplacée.</p>
      <ButtonLink href="/" className="mt-8">Retour à l&apos;accueil</ButtonLink>
    </div>
  );
}
