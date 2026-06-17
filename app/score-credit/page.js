/*
  ============================================================
  PAGE : Score de crédit ("/score-credit")
  À QUOI ÇA SERT ?

  Affiche le "score de confiance financière" du commerçant,
  c'est-à-dire une note (sur 1000) qui indique sa fiabilité
  pour obtenir un crédit auprès de BCX Finance.

  Contenu :
  - une grosse note (ex: 850/1000)
  - les facteurs qui influencent cette note
  - des conseils pour l'améliorer
  - un bouton pour demander un certificat de crédit
  ============================================================
*/

"use client";

import { History, Calendar, Wallet, Lightbulb, ShieldCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import { creditScore } from "@/lib/mock-data";

// On associe chaque "icon" (texte) à un composant d'icône réel
const ICONS = {
  history: History,
  calendar: Calendar,
  wallet: Wallet,
};

export default function PageScoreCredit() {
  // Calcul du pourcentage pour la barre de progression circulaire
  const percent = Math.round((creditScore.value / creditScore.max) * 100);

  return (
    <AppShell title="Score de crédit">
      <div className="space-y-6">
        {/* ---------------------------------------------------
            JAUGE DE SCORE
        --------------------------------------------------- */}
        <section className="fade-in flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-48 w-48 items-center justify-center">
            {/* Cercle de fond */}
            <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="var(--color-surface-strong)"
                strokeWidth="8"
              />
              {/* Cercle de progression (couleur dorée) */}
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="var(--color-secondary)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(percent / 100) * 276} 276`}
              />
            </svg>

            <div className="flex flex-col items-center">
              <span className="text-xs text-[var(--color-on-surface-soft)]">
                SCORE ACTUEL
              </span>
              <span className="font-display text-4xl font-bold text-[var(--color-primary)]">
                {creditScore.value}
              </span>
              <span className="text-xs text-[var(--color-on-surface-soft)]">
                /{creditScore.max}
              </span>
              <div className="mt-2">
                <Badge text={creditScore.label} color="success" />
              </div>
            </div>
          </div>

          <p className="max-w-sm text-sm text-[var(--color-on-surface-soft)]">
            {creditScore.description}
          </p>
          <p className="mt-2 text-xs text-[var(--color-outline)]">
            {creditScore.updatedAt}
          </p>
        </section>

        {/* ---------------------------------------------------
            FACTEURS DU SCORE
        --------------------------------------------------- */}
        <section className="fade-in grid gap-4 md:grid-cols-3">
          {creditScore.factors.map((factor) => {
            const Icon = ICONS[factor.icon] || History;
            return (
              <Card
                key={factor.id}
                className="border-l-4 border-[var(--color-secondary-light)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] text-[var(--color-primary)]">
                    <Icon size={20} />
                  </div>
                  <Badge
                    text={factor.status === "positive" ? "Positif" : "Bon"}
                    color={factor.status === "positive" ? "success" : "info"}
                  />
                </div>
                <h3 className="font-display text-base font-bold">
                  {factor.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
                  {factor.description}
                </p>
              </Card>
            );
          })}
        </section>

        {/* ---------------------------------------------------
            CONSEILS POUR AMÉLIORER LE SCORE
        --------------------------------------------------- */}
        <section className="fade-in">
          <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
            <Lightbulb size={20} className="text-[var(--color-secondary)]" />
            Conseils pour améliorer votre score
          </h3>
          <div className="space-y-3">
            {creditScore.tips.map((tip) => (
              <Card key={tip.id} className="bg-[var(--color-surface-soft)]">
                <p className="font-semibold">{tip.title}</p>
                <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
                  {tip.description}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------
            DEMANDE DE CERTIFICAT
        --------------------------------------------------- */}
        <section className="fade-in space-y-2">
          <button className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white transition-transform active:scale-95">
            <ShieldCheck size={20} />
            Demander un certificat de crédit
          </button>
          <p className="text-center text-xs text-[var(--color-outline)]">
            Les certificats sont délivrés en format PDF sous 24 heures.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
