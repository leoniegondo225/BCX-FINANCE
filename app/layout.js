/*
  ============================================================
  FICHIER : app/layout.js
  Moule commun à toutes les pages + SplashScreen animé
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
import SplashScreen from "@/components/SplashScreen";

export const metadata = {
  title: "BCX Finance - Espace Marchand",
  description:
    "BCX Finance aide les PME à gérer leurs finances simplement, même sans internet.",
  manifest: "/manifest.json",
  icons: {
    icon:  [
      { url: "/favicon.ico",      sizes: "32x32",  type: "image/x-icon" },
      { url: "/favicon-32.png",   sizes: "32x32",  type: "image/png"    },
      { url: "/icon-192.png",     sizes: "192x192",type: "image/png"    },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  appleWebApp: {
    capable:         true,
    statusBarStyle:  "black-translucent",
    title:           "BCX Finance",
  },
};

export const viewport = {
  themeColor:   "#0d1b2a",
  width:        "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="manifest"         href="/manifest.json" />
        <link rel="icon"             href="/favicon.ico" sizes="32x32" />
        <link rel="icon"             href="/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="theme-color"     content="#0d1b2a" />
      </head>
      <body className="antialiased">
        {/* Splash screen animé — s'affiche à chaque chargement de page */}
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
