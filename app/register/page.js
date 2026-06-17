"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowLeft, ArrowRight } from "lucide-react";
import { register } from "@/lib/authStore";
import Toast, { useToast } from "@/components/Toast";
import { useLang } from "@/lib/i18n/useLang";

export default function RegisterPage() {
  const router = useRouter();
  const { t, theme } = useLang();
  const { toast, showToast } = useToast();
  const a = t.auth;
  const [form, setForm]       = useState({ firstName:"", lastName:"", businessName:"", city:"", email:"", password:"" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDark  = theme === "dark";
  const bg      = isDark ? "#0a0e1a" : "#f8faff";
  const surface = isDark ? "#1a2238" : "#ffffff";
  const border  = isDark ? "#2a3652" : "#e2e8f0";
  const text    = isDark ? "#f0f4ff" : "#0d1b2a";
  const text2   = isDark ? "#a8b4d0" : "#44474c";

  const inp = { width:"100%", padding:"12px 16px", borderRadius:12, border:`1px solid ${border}`, background:"transparent", color:text, fontSize:14, outline:"none", boxSizing:"border-box" };

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.businessName.trim() || !form.email.trim() || !form.password.trim()) {
      showToast("❌ Veuillez remplir tous les champs obligatoires", "error"); return;
    }
    if (form.password.length < 6) { showToast("❌ Le mot de passe doit avoir au moins 6 caractères", "error"); return; }
    setLoading(true);
    setTimeout(() => {
      const result = register(form);
      if (result.success) {
        showToast("✅ Compte créé ! Bienvenue sur BCX Finance 🎉", "success", 2000);
        setTimeout(() => router.push("/accueil"), 1500);
      } else {
        showToast("❌ " + result.error, "error");
        setLoading(false);
      }
    }, 800);
  }

  return (
    <div style={{ minHeight:"100vh", background:bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px", fontFamily:"Inter,sans-serif" }}>
      <div style={{ width:"100%", maxWidth:480, marginBottom:20 }}>
        <Link href="/" style={{ display:"inline-flex", alignItems:"center", gap:6, color:text2, textDecoration:"none", fontSize:14, fontWeight:600 }}>
          <ArrowLeft size={16}/> Retour au site
        </Link>
      </div>
      <div style={{ width:"100%", maxWidth:480, background:surface, border:`1px solid ${border}`, borderRadius:24, padding:"36px", boxShadow:`0 8px 32px rgba(0,0,0,${isDark?0.4:0.08})` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24 }}>
          <svg viewBox="0 0 40 40" width="36" height="36"><rect width="40" height="40" rx="10" fill="#0d1b2a"/><rect x="8" y="10" width="24" height="3" rx="1.5" fill="#d4af37"/><text x="20" y="30" textAnchor="middle" fontFamily="Arial Black" fontWeight="900" fontSize="18" fill="#d4af37">B</text><rect x="8" y="30" width="24" height="3" rx="1.5" fill="#d4af37"/></svg>
          <span style={{ fontFamily:"Montserrat,sans-serif", fontWeight:900, fontSize:18, color:text }}>BCX <span style={{ color:"#d4af37" }}>Finance</span></span>
        </div>
        <h1 style={{ fontFamily:"Montserrat,sans-serif", fontSize:22, fontWeight:900, color:text, marginBottom:4 }}>{a.registerTitle}</h1>
        <p style={{ fontSize:14, color:text2, marginBottom:24 }}>{a.registerSubtitle}</p>
        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div>
              <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.firstName} *</label>
              <input type="text" value={form.firstName} onChange={e=>setForm(p=>({...p,firstName:e.target.value}))} required placeholder="Ex: Aminata" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
            </div>
            <div>
              <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.lastName}</label>
              <input type="text" value={form.lastName} onChange={e=>setForm(p=>({...p,lastName:e.target.value}))} placeholder="Ex: Traoré" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
            </div>
          </div>
          <div>
            <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.businessName} *</label>
            <input type="text" value={form.businessName} onChange={e=>setForm(p=>({...p,businessName:e.target.value}))} required placeholder="Ex: Boutique Aminata Tissus" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
          </div>
          <div>
            <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.city}</label>
            <input type="text" value={form.city} onChange={e=>setForm(p=>({...p,city:e.target.value}))} placeholder="Ex: Ouagadougou" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
          </div>
          <div>
            <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.email} *</label>
            <input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required placeholder="aminata@boutique.com" style={inp} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
          </div>
          <div>
            <label style={{ display:"block", fontSize:12, fontWeight:600, color:text, marginBottom:5 }}>{a.password} *</label>
            <div style={{ position:"relative" }}>
              <input type={showPwd?"text":"password"} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required placeholder="Min. 6 caractères" style={{ ...inp, paddingRight:48 }} onFocus={e=>e.target.style.borderColor="#d4af37"} onBlur={e=>e.target.style.borderColor=border}/>
              <button type="button" onClick={()=>setShowPwd(!showPwd)} style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:text2 }}>
                {showPwd?<EyeOff size={18}/>:<Eye size={18}/>}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} style={{ marginTop:8, padding:"14px", borderRadius:99, fontFamily:"Montserrat,sans-serif", fontWeight:700, fontSize:15, background:"linear-gradient(135deg,#d4af37,#fed65b)", color:"#0d1b2a", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8, opacity:loading?0.7:1 }}>
            {loading?"Création du compte...":<>{a.registerBtn} <ArrowRight size={18}/></>}
          </button>
        </form>
        <p style={{ textAlign:"center", marginTop:18, fontSize:14, color:text2 }}>
          {a.hasAccount}{" "}<Link href="/login" style={{ color:"#d4af37", fontWeight:700, textDecoration:"none" }}>{a.signIn}</Link>
        </p>
      </div>
      <Toast toast={toast}/>
    </div>
  );
}
