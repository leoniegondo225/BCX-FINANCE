/*
  ============================================================
  FICHIER : app/layout.js
  À QUOI ÇA SERT ?

  Le "moule" commun à toutes les pages. On y définit :
  - La langue (français)
  - Le titre et la description du site
  - Les polices (Montserrat + Inter, incluses localement)
  - Les balises PWA : manifest, couleur de thème, icône Apple
    → ces balises permettent au site d'être installé comme
      une vraie application sur Android et iPhone
  ============================================================
*/

import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";

export const metadata = {
  title: "BCX Finance - Espace Marchand",
  description:
    "BCX Finance aide les PME à gérer leurs finances simplement, même sans internet.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BCX Finance",
  },
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: "#0d1b2a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        {/* Lien vers le manifest PWA */}
        <link rel="manifest" href="/manifest.json" />
        {/* Icône pour iPhone (Apple Touch Icon) */}
        <link rel="apple-touch-icon" href="/icon-192.png" />
        {/* Couleur de la barre de statut sur mobile */}
        <meta name="theme-color" content="#0d1b2a" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
