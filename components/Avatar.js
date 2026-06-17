/*
  ============================================================
  FICHIER : components/Avatar.js
  À QUOI ÇA SERT ?

  Affiche un petit cercle coloré avec les initiales d'une
  personne (par exemple "AT" pour Aminata Traoré).

  POURQUOI PAS UNE VRAIE PHOTO ?
  - Le site doit fonctionner hors-ligne, sans dépendre
    d'images chargées depuis internet.
  - C'est aussi plus respectueux de la vie privée pour une
    démo avec des données fictives.

  COMMENT L'UTILISER ?
    <Avatar initials="AT" />
    <Avatar initials="AT" size={48} />
  ============================================================
*/

export default function Avatar({ initials = "?", size = 40 }) {
  return (
    <div
      className="flex items-center justify-center rounded-full font-display font-bold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        backgroundColor: "var(--color-secondary-light)",
        color: "var(--color-on-secondary)",
      }}
    >
      {initials}
    </div>
  );
}
