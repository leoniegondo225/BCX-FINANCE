"use client";
// Wrapper Client Component — seul endroit autorisé pour dynamic + ssr:false
import dynamic from "next/dynamic";

const SplashScreen = dynamic(
  () => import("@/components/SplashScreen"),
  { ssr: false }
);

export default function SplashWrapper() {
  return <SplashScreen />;
}
