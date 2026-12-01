/** Données structurées schema.org (JSON-LD). Le contenu est généré côté serveur à partir de données maîtrisées. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // « < » est échappé pour empêcher toute fermeture prématurée de la balise <script>.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
