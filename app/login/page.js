"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowLeft, ArrowRight } from "lucide-react";
import { login } from "@/lib/authStore";
import Toast, { useToast } from "@/components/Toast";
import { useLang } from "@/lib/i18n/useLang";

export default function LoginPage() {
  const router = useRouter();
  const { t, theme } = useLang();
  const { toast, showToast } = useToast();
  const a = t.auth;
  const [form, setForm]       = useState({ email:"", password:"" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDark  = theme === "dark";
  const bg      = isDark ? "#0a0e1a" : "#f8faff";
  const surface = isDark ? "#1a2238" : "#ffffff";
  const border  = isDark ? "#2a3652" : "#e2e8f0";
  const text    = isDark ? "#f0f4ff" : "#0d1b2a";
  const text2   = isDark ? "#a8b4d0" : "#44474c";

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const result = login(form.email, form.password);
      if (result.success) {
        showToast("✅ Connexion réussie ! Redirection...", "success", 1500);
        setTimeout(() => router.push("/accueil"), 1200);
      } else {
        showToast("❌ " + result.error, "error");
        setLoading(false);
      }
    }, 600);
  }

  const inp = { width:"100%", padding:"13px 16px", borderRadius:12, border:`1px solid ${border}`, background:"transparent", color:text, fontSize:14, outline:"none", boxSizing:"border-box" };

  return (
    <div style={{ minHeight:"100vh", background:bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px", fontFamily:"Inter,sans-serif" }}>
      <div style={{ width:"100%", maxWidth:440, marginBottom:20 }}>
        <Link href="/" style={{ display:"inline-flex", alignItems:"center", gap:6, color:text2, textDecoration:"none", fontSize:14, fontWeight:600 }}>
          <ArrowLeft size={16}/> Retour au site
        </Link>
      </div>
      <div style={{ width:"100%", maxWidth:440, background:surface, border:`1px solid ${border}`, borderRadius:24, padding:"40px 36px", boxShadow:`0 8px 32px rgba(0,0,0,${isDark?0.4:0.08})` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
          <svg viewBox="0 0 40 40" width="40" height="40">
            <rect width="40" height="40" rx="10" fill="#0d1b2a"/>
            <rect x="8" y="10" width="24" height="3" rx="1.5" fill="#d4af37"/>
            <text x="20" y="30" textAnchor="middle" fontFamily="Arial Black" fontWeight="900" fontSize="18" fill="#d4af37">B</text>
            <rect x="8" y="30" width="24" height="3" rx="1.5" fill="#d4af37"/>
          </svg>
          <span style={{ fontFamily:"Montserrat,sans-serif", fontWeight:900, fontSize:20, color:text }}>BCX <span style={{ color:"#d4af37" }}>Finance</span></span>
        </div>
        <h1 style={{ fontFamily:"Montserrat,sans-serif", fontSize:26, fontWeight:900, color:text, marginBottom:4 }}>{a.loginTitle}</h1>
        <p style={{ fontSize:14, color:text2, marginBottom:28 }}>{a.loginSubtitle}</p>
        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:text, marginBottom:6 }}>{a.email}</label>
            <input type="text" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required placeholder="aminata@boutique.com" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
          </div>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <label style={{ fontSize:13, fontWeight:600, color:text }}>{a.password}</label>
              <a href="#" style={{ fontSize:12, color:"#d4af37", textDecoration:"none" }}>{a.forgotPwd}</a>
            </div>
            <div style={{ position:"relative" }}>
              <input type={showPwd?"text":"password"} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required placeholder="••••••••" style={{ ...inp, paddingRight:48 }} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
              <button type="button" onClick={()=>setShowPwd(!showPwd)} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:text2 }}>
                {showPwd?<EyeOff size={18}/>:<Eye size={18}/>}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} style={{ padding:"15px", borderRadius:99, fontFamily:"Montserrat,sans-serif", fontWeight:700, fontSize:16, background:"linear-gradient(135deg,#d4af37,#fed65b)", color:"#0d1b2a", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8, opacity:loading?0.7:1 }}>
            {loading?"Connexion...":<>{a.loginBtn} <ArrowRight size={18}/></>}
          </button>
        </form>
        <p style={{ textAlign:"center", marginTop:20, fontSize:14, color:text2 }}>
          {a.noAccount}{" "}<Link href="/register" style={{ color:"#d4af37", fontWeight:700, textDecoration:"none" }}>{a.signUp}</Link>
        </p>
      </div>
      <Toast toast={toast}/>
    </div>
  );
}
