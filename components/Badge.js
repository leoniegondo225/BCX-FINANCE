/*
  ============================================================
  FICHIER : components/Badge.js
  À QUOI ÇA SERT ?

  Affiche une petite "pastille" colorée avec du texte,
  par exemple : "Vérifié" (vert), "En attente" (orange)...

  COMMENT L'UTILISER ?
    <Badge text="Vérifié" color="success" />
    <Badge text="En attente" color="warning" />

  Couleurs disponibles : "success", "warning", "danger", "info"
  ============================================================
*/

const COLOR_CLASSES = {
  success: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  warning: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  danger: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  info: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
};

export default function Badge({ text, color = "info" }) {
  const colorClass = COLOR_CLASSES[color] || COLOR_CLASSES.info;

  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-pill)] px-3 py-1 text-xs font-semibold ${colorClass}`}
    >
      {text}
    </span>
  );
}
