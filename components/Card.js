/*
  ============================================================
  FICHIER : components/Card.js
  À QUOI ÇA SERT ?

  C'est une simple "boîte" blanche avec des coins arrondis
  et une ombre douce. On l'utilise partout sur le site pour
  présenter une information (un chiffre, une liste, etc.).

  COMMENT L'UTILISER ?

    <Card>
      <p>Contenu de la carte</p>
    </Card>

    // On peut ajouter des classes supplémentaires :
    <Card className="bg-[var(--color-primary)] text-white">
      ...
    </Card>
  ============================================================
*/

export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-[var(--radius-card)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-soft)] ${className}`}
    >
      {children}
    </div>
  );
}
