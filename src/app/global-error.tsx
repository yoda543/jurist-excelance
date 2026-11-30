"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#F8F7F3", color: "#333", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <h1 style={{ color: "#101E35" }}>Une erreur inattendue est survenue</h1>
          <button onClick={reset} style={{ marginTop: 16, padding: "10px 20px", background: "#101E35", color: "#F8F7F3", border: 0, borderRadius: 6, cursor: "pointer" }}>Réessayer</button>
        </div>
      </body>
    </html>
  );
}
