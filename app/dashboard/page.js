"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isLoggedIn } from "@/lib/authStore";

export default function DashboardRedirect() {
  const router = useRouter();
  useEffect(() => {
    // Toujours rediriger vers la bonne destination
    if (isLoggedIn()) {
      router.replace("/accueil"); // vrai dashboard de l'app
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#0d1b2a" }}>
      <div style={{ textAlign:"center" }}>
        <svg viewBox="0 0 40 40" width="60" height="60" style={{ margin:"0 auto 16px" }}>
          <rect width="40" height="40" rx="10" fill="#1c3148"/>
          <rect x="8" y="10" width="24" height="3" rx="1.5" fill="#d4af37"/>
          <text x="20" y="30" textAnchor="middle" fontFamily="Arial Black" fontWeight="900" fontSize="18" fill="#d4af37">B</text>
          <rect x="8" y="30" width="24" height="3" rx="1.5" fill="#d4af37"/>
        </svg>
        <p style={{ fontFamily:"Montserrat,sans-serif", fontWeight:700, color:"rgba(255,255,255,0.6)", fontSize:14 }}>Redirection...</p>
      </div>
    </div>
  );
}
