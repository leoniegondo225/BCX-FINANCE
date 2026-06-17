"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sun, Moon, Globe, Menu, X, ArrowRight, Check, WifiOff, Mic, TrendingUp, Package, Star, ChevronDown, Play, Shield, Heart, CreditCard } from "lucide-react";
import { useLang } from "@/lib/i18n/useLang";
import { LANGS } from "@/lib/i18n/translations";
import { isLoggedIn } from "@/lib/authStore";

/* ── COMPOSANTS LOCAUX ─────────────────────────────────────── */
function Badge({ children }) {
  return <span style={{ display:"inline-flex",alignItems:"center",gap:6,padding:"6px 14px",borderRadius:99,background:"var(--lp-gold-bg)",color:"var(--lp-gold)",fontSize:13,fontWeight:700,border:"1px solid var(--lp-gold)" }}>{children}</span>;
}

function FeatureCard({ icon:Icon, title, desc, delay=0 }) {
  return (
    <div className="fade-in" style={{ animationDelay:`${delay}ms`,background:"var(--lp-surface)",borderRadius:20,border:"1px solid var(--lp-border)",padding:"28px 24px",boxShadow:"var(--lp-shadow)",transition:"transform 0.2s,box-shadow 0.2s" }}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="var(--lp-shadow-lg)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="var(--lp-shadow)";}}>
      <div style={{ width:48,height:48,borderRadius:14,background:"var(--lp-gold-bg)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16,color:"var(--lp-gold)" }}><Icon size={24}/></div>
      <h3 style={{ fontFamily:"Montserrat,sans-serif",fontSize:17,fontWeight:700,color:"var(--lp-text)",marginBottom:8 }}>{title}</h3>
      <p style={{ fontSize:14,color:"var(--lp-text2)",lineHeight:1.6,margin:0 }}>{desc}</p>
    </div>
  );
}

function AvatarInits({ initials, size=44 }) {
  return <div style={{ width:size,height:size,borderRadius:"50%",background:"linear-gradient(135deg,#d4af37,#fed65b)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Montserrat,sans-serif",fontWeight:900,fontSize:size*0.36,color:"#0d1b2a",flexShrink:0 }}>{initials}</div>;
}

function LogoSVG({ size=40 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size}>
      <rect width="40" height="40" rx="10" fill="#0d1b2a"/>
      <rect x="8" y="10" width="24" height="3" rx="1.5" fill="#d4af37"/>
      <text x="20" y="30" textAnchor="middle" fontFamily="Arial Black" fontWeight="900" fontSize="18" fill="#d4af37">B</text>
      <rect x="8" y="30" width="24" height="3" rx="1.5" fill="#d4af37"/>
    </svg>
  );
}

/* ── PHONE MOCKUP ──────────────────────────────────────────── */
function PhoneMockup() {
  return (
    <div className="float" style={{ width:230,height:460,background:"#0d1b2a",borderRadius:36,border:"4px solid #1c3148",padding:"10px 9px",boxShadow:"0 32px 80px rgba(0,0,0,0.45)",overflow:"hidden" }}>
      <div style={{ width:72,height:18,background:"#0d1b2a",borderRadius:10,margin:"0 auto 8px",border:"3px solid #1c3148" }}/>
      <div style={{ background:"#f6f9ff",borderRadius:22,height:"100%",padding:13,overflow:"hidden" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
          <div><div style={{ fontSize:8,color:"#74777d" }}>Bonjour,</div><div style={{ fontSize:12,fontWeight:700,color:"#0d1b2a",fontFamily:"Montserrat,sans-serif" }}>Aminata 👋</div></div>
          <div style={{ width:26,height:26,borderRadius:"50%",background:"linear-gradient(135deg,#d4af37,#fed65b)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#0d1b2a" }}>AT</div>
        </div>
        <div style={{ background:"#0d1b2a",borderRadius:14,padding:12,marginBottom:9 }}>
          <div style={{ fontSize:7,color:"rgba(255,255,255,0.5)",marginBottom:3 }}>SOLDE NET</div>
          <div style={{ fontSize:19,fontWeight:900,color:"#fed65b",fontFamily:"Montserrat,sans-serif" }}>330 000</div>
          <div style={{ fontSize:7,color:"rgba(255,255,255,0.4)" }}>FCFA · ↑ +15% ce mois</div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:9 }}>
          {[["💰","Revenus","450 000","#e3f6ee","#1b8a5a"],["💸","Dépenses","120 000","#fdeaea","#ba1a1a"]].map(([e,l,v,bg,tc])=>(
            <div key={l} style={{ background:bg,borderRadius:9,padding:"7px 9px" }}>
              <div style={{ fontSize:7,color:"#44474c" }}>{e} {l}</div>
              <div style={{ fontSize:11,fontWeight:700,color:tc,fontFamily:"Montserrat,sans-serif" }}>{v}</div>
              <div style={{ fontSize:6,color:tc }}>FCFA</div>
            </div>
          ))}
        </div>
        <div style={{ background:"#0d1b2a",borderRadius:10,padding:"9px 9px 5px" }}>
          <div style={{ fontSize:7,color:"rgba(255,255,255,0.6)",marginBottom:5 }}>Évolution des revenus</div>
          <svg viewBox="0 0 180 45" width="100%">
            <path d="M0 38 C20 33 40 23 60 18 C80 13 100 28 120 20 C140 12 160 4 180 7" fill="none" stroke="#fed65b" strokeWidth="2" strokeLinecap="round"/>
            <path d="M0 38 C20 33 40 23 60 18 C80 13 100 28 120 20 C140 12 160 4 180 7 L180 45 L0 45Z" fill="rgba(212,175,55,0.12)"/>
          </svg>
          <div style={{ display:"flex",justifyContent:"space-between" }}>
            {["Jan","Fév","Mar","Avr","Mai","Juin"].map(m=><span key={m} style={{ fontSize:6,color:"rgba(255,255,255,0.35)" }}>{m}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── CARTE AFRIQUE SVG ─────────────────────────────────────── */
function AfriqueMap() {
  const actifs = [{cx:178,cy:160,r:10},{cx:185,cy:175,r:8},{cx:165,cy:195,r:9},{cx:200,cy:185,r:8},{cx:220,cy:182,r:12},{cx:240,cy:195,r:10},{cx:250,cy:185,r:9},{cx:265,cy:200,r:8},{cx:275,cy:195,r:9},{cx:290,cy:190,r:12},{cx:330,cy:240,r:10},{cx:315,cy:260,r:9}];
  const inactifs = [{cx:250,cy:140,r:8},{cx:300,cy:160,r:11},{cx:280,cy:290,r:11}];
  return (
    <svg viewBox="0 0 500 440" width="100%" style={{ maxWidth:400 }}>
      <ellipse cx="250" cy="220" rx="218" ry="204" fill="var(--lp-bg3)" stroke="var(--lp-border)" strokeWidth="1"/>
      {[[178,160,200,185],[200,185,220,182],[220,182,240,195],[275,195,290,190],[265,200,275,195],[240,195,250,185]].map(([x1,y1,x2,y2],i)=>(
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d4af37" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5"/>
      ))}
      {inactifs.map((p,i)=><circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="var(--lp-border)" opacity="0.35"/>)}
      {actifs.map((p,i)=>(
        <g key={i}>
          <circle cx={p.cx} cy={p.cy} r={p.r} fill="#d4af37" stroke="#fed65b" strokeWidth="2"/>
          <circle cx={p.cx} cy={p.cy} r={p.r} fill="none" stroke="#d4af37" strokeWidth="1" opacity="0.3">
            <animate attributeName="r" from={p.r} to={p.r+10} dur="2.5s" repeatCount="indefinite" begin={`${i*0.22}s`}/>
            <animate attributeName="opacity" from="0.4" to="0" dur="2.5s" repeatCount="indefinite" begin={`${i*0.22}s`}/>
          </circle>
        </g>
      ))}
      {[{cx:220,cy:170,txt:"Burkina"},{cx:178,cy:148,txt:"Sénégal"},{cx:330,cy:228,txt:"Kenya"},{cx:294,cy:178,txt:"Nigeria"}].map((l,i)=>(
        <text key={i} x={l.cx} y={l.cy} textAnchor="middle" fontSize="9" fill="var(--lp-text3)" fontFamily="Inter,sans-serif">{l.txt}</text>
      ))}
      <g transform="translate(18,406)">
        <circle cx="6" cy="6" r="5" fill="#d4af37"/><text x="15" y="10" fontSize="10" fill="var(--lp-text2)" fontFamily="Inter,sans-serif">Pays actifs (12)</text>
        <circle cx="100" cy="6" r="5" fill="var(--lp-border)"/><text x="109" y="10" fontSize="10" fill="var(--lp-text2)" fontFamily="Inter,sans-serif">Prochainement</text>
      </g>
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE PRINCIPALE
════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const { lang, changeLang, theme, toggleTheme, t } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => { try { setLoggedIn(isLoggedIn()); } catch {} }, []);

  const nav = t.nav;
  const isDark = theme === "dark";

  return (
    <div style={{ background:"var(--lp-bg)", color:"var(--lp-text)", minHeight:"100vh", fontFamily:"Inter,sans-serif" }}>

      {/* ══ NAVBAR ══ */}
      <nav style={{ position:"sticky",top:0,zIndex:100,background:"var(--lp-bg)",borderBottom:"1px solid var(--lp-border)",backdropFilter:"blur(12px)" }}>
        <div style={{ maxWidth:1100,margin:"0 auto",padding:"0 24px",height:66,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <Link href="/" style={{ display:"flex",alignItems:"center",gap:10,textDecoration:"none" }}>
            <LogoSVG size={38}/><span style={{ fontFamily:"Montserrat,sans-serif",fontWeight:900,fontSize:19,color:"var(--lp-text)" }}>BCX <span style={{ color:"#d4af37" }}>Finance</span></span>
          </Link>

          <div style={{ display:"flex",alignItems:"center",gap:26,fontSize:14,fontWeight:600 }} className="hidden md:flex">
            {[["#features",nav.features],["#how",nav.howItWorks],["#testimonials",nav.testimonials],["#pricing",nav.pricing]].map(([h,l])=>(
              <a key={h} href={h} style={{ color:"var(--lp-text2)",textDecoration:"none" }} onMouseEnter={e=>e.target.style.color="#d4af37"} onMouseLeave={e=>e.target.style.color="var(--lp-text2)"}>{l}</a>
            ))}
          </div>

          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <div style={{ position:"relative" }}>
              <button onClick={()=>{setLangOpen(!langOpen);setMenuOpen(false);}} style={{ display:"flex",alignItems:"center",gap:5,padding:"6px 10px",borderRadius:99,border:"1px solid var(--lp-border)",background:"transparent",color:"var(--lp-text)",cursor:"pointer",fontSize:13,fontWeight:600 }}>
                <Globe size={14}/> {LANGS.find(l=>l.code===lang)?.flag||"🇫🇷"} <ChevronDown size={12}/>
              </button>
              {langOpen && (
                <div style={{ position:"absolute",top:"calc(100% + 8px)",right:0,background:"var(--lp-surface)",border:"1px solid var(--lp-border)",borderRadius:14,overflow:"hidden",boxShadow:"var(--lp-shadow-lg)",zIndex:200,minWidth:180 }}>
                  {LANGS.map(l=>(
                    <button key={l.code} onClick={()=>{changeLang(l.code);setLangOpen(false);}} style={{ display:"flex",alignItems:"center",gap:10,width:"100%",padding:"11px 16px",background:lang===l.code?"var(--lp-gold-bg)":"transparent",border:"none",cursor:"pointer",color:"var(--lp-text)",fontSize:14,fontWeight:600,textAlign:"left" }}>
                      {l.flag} {l.label} {lang===l.code&&<Check size={13} style={{ marginLeft:"auto",color:"#d4af37" }}/>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={toggleTheme} style={{ width:36,height:36,borderRadius:"50%",border:"1px solid var(--lp-border)",background:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"var(--lp-text)" }}>
              {isDark?<Sun size={16}/>:<Moon size={16}/>}
            </button>
            <div style={{ display:"flex",gap:8 }} className="hidden md:flex">
              {loggedIn ? (
                <Link href="/accueil" style={{ padding:"8px 18px",borderRadius:99,background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,fontSize:14,textDecoration:"none" }}>Mon espace →</Link>
              ) : (
                <>
                  <Link href="/login"    style={{ padding:"8px 18px",borderRadius:99,border:"1px solid var(--lp-border)",color:"var(--lp-text)",fontWeight:600,fontSize:14,textDecoration:"none" }}>{nav.login}</Link>
                  <Link href="/register" style={{ padding:"8px 18px",borderRadius:99,background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,fontSize:14,textDecoration:"none" }}>{nav.register}</Link>
                </>
              )}
            </div>
            <button onClick={()=>{setMenuOpen(!menuOpen);setLangOpen(false);}} className="md:hidden" style={{ width:36,height:36,borderRadius:"50%",border:"1px solid var(--lp-border)",background:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"var(--lp-text)" }}>
              {menuOpen?<X size={16}/>:<Menu size={16}/>}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ background:"var(--lp-surface)",borderTop:"1px solid var(--lp-border)",padding:"18px 24px",display:"flex",flexDirection:"column",gap:14 }}>
            {[["#features",nav.features],["#how",nav.howItWorks],["#testimonials",nav.testimonials],["#pricing",nav.pricing]].map(([h,l])=>(
              <a key={h} href={h} onClick={()=>setMenuOpen(false)} style={{ color:"var(--lp-text)",textDecoration:"none",fontWeight:600,fontSize:16 }}>{l}</a>
            ))}
            <div style={{ display:"flex",gap:10,paddingTop:10,borderTop:"1px solid var(--lp-border)" }}>
              <Link href="/login"    style={{ flex:1,textAlign:"center",padding:"12px",borderRadius:99,border:"1px solid var(--lp-border)",color:"var(--lp-text)",fontWeight:600,textDecoration:"none" }}>{nav.login}</Link>
              <Link href="/register" style={{ flex:1,textAlign:"center",padding:"12px",borderRadius:99,background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,textDecoration:"none" }}>{nav.register}</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ══ HERO avec vraie photo ══ */}
      <section style={{ padding:"80px 24px 60px",maxWidth:1100,margin:"0 auto" }}>
        <div style={{ display:"flex",flexWrap:"wrap",alignItems:"center",gap:56 }}>
          <div style={{ flex:"1 1 400px" }} className="fade-in-left">
            <div style={{ marginBottom:18 }}><Badge>{t.hero.badge}</Badge></div>
            <h1 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(32px,5vw,58px)",fontWeight:900,lineHeight:1.1,color:"var(--lp-text)",marginBottom:18 }}>
              {t.hero.title1} <span className="shimmer">{t.hero.title2}</span><br/>{t.hero.title3}
            </h1>
            <p style={{ fontSize:17,color:"var(--lp-text2)",lineHeight:1.75,maxWidth:500,marginBottom:32 }}>{t.hero.subtitle}</p>
            <div style={{ display:"flex",flexWrap:"wrap",gap:12,marginBottom:40 }}>
              <Link href="/register" style={{ padding:"15px 30px",borderRadius:99,background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,fontSize:16,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:8 }}>
                {t.hero.cta1} <ArrowRight size={18}/>
              </Link>
              <a href="#features" style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"15px 30px",borderRadius:99,border:"1px solid var(--lp-border)",color:"var(--lp-text)",fontWeight:600,fontSize:16,textDecoration:"none" }}>
                <Play size={16}/> {t.hero.cta2}
              </a>
            </div>
            <div style={{ display:"flex",flexWrap:"wrap",gap:28 }}>
              {[["50 000+",t.hero.stats.merchants],["12",t.hero.stats.countries],["100%",t.hero.stats.offline]].map(([v,l])=>(
                <div key={l}><div style={{ fontFamily:"Montserrat,sans-serif",fontSize:28,fontWeight:900,color:"var(--lp-gold)" }}>{v}</div><div style={{ fontSize:13,color:"var(--lp-text2)" }}>{l}</div></div>
              ))}
            </div>
          </div>

          {/* Phone mockup + photo */}
          <div style={{ flex:"1 1 260px",display:"flex",justifyContent:"center",position:"relative" }} className="fade-in-right">
            <PhoneMockup/>
            {/* Photo commerçante (image 1) */}
            <div style={{ position:"absolute",bottom:-20,right:-20,width:130,height:130,borderRadius:20,overflow:"hidden",border:"3px solid var(--lp-bg)",boxShadow:"var(--lp-shadow-lg)" }}>
              <Image src="/images/commerçante-tissus.webp" alt="Commerçante africaine" fill style={{ objectFit:"cover" }}/>
            </div>
          </div>
        </div>
      </section>

      {/* ══ BANDE PHOTOS (les 4 vraies images en ligne) ══ */}
      <section style={{ background:"var(--lp-bg2)",padding:"50px 0",overflow:"hidden" }}>
        <div style={{ display:"flex",gap:16,padding:"0 24px",maxWidth:1100,margin:"0 auto",flexWrap:"wrap" }}>
          {[
            { src:"/images/commerçante-tissus.webp",   alt:"Commerçante de tissus",  cap:"Commerçante de tissus, Ouagadougou" },
            { src:"/images/commercant-epicerie.jpg",   alt:"Épicier africain",        cap:"Épicier, Dakar" },
            { src:"/images/afrique-digitale.webp",     alt:"Carte Afrique digitale",  cap:"BCX Finance couvre 12 pays" },
            { src:"/images/vendeuse-marche.webp",      alt:"Vendeuse au marché",      cap:"Vendeuse au marché, Lagos" },
          ].map((img,i)=>(
            <div key={i} className="fade-in" style={{ animationDelay:`${i*100}ms`,flex:"1 1 220px",borderRadius:16,overflow:"hidden",position:"relative",height:200,boxShadow:"var(--lp-shadow)" }}>
              <Image src={img.src} alt={img.alt} fill style={{ objectFit:"cover" }}/>
              <div style={{ position:"absolute",inset:0,background:"linear-gradient(to top,rgba(13,27,42,0.7) 0%,transparent 60%)" }}/>
              <p style={{ position:"absolute",bottom:12,left:12,right:12,fontSize:12,color:"#fff",fontWeight:600,margin:0 }}>{img.cap}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ PROBLÈME ══ */}
      <section style={{ padding:"70px 24px" }} id="problem">
        <div style={{ maxWidth:1100,margin:"0 auto",textAlign:"center" }}>
          <div style={{ marginBottom:16 }}><Badge>{t.problem.badge}</Badge></div>
          <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(24px,4vw,40px)",fontWeight:900,color:"var(--lp-text)",marginBottom:14 }}>{t.problem.title}</h2>
          <p style={{ fontSize:17,color:"var(--lp-text2)",maxWidth:540,margin:"0 auto 44px" }}>{t.problem.subtitle}</p>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:22 }}>
            {t.problem.cards.map((c,i)=>(
              <div key={i} className="fade-in" style={{ animationDelay:`${i*120}ms`,background:"var(--lp-surface)",borderRadius:20,border:"1px solid var(--lp-border)",padding:"28px",boxShadow:"var(--lp-shadow)",textAlign:"left" }}>
                <div style={{ fontSize:34,marginBottom:14 }}>{["😔","📉","🏦"][i]}</div>
                <h3 style={{ fontFamily:"Montserrat,sans-serif",fontSize:17,fontWeight:700,color:"var(--lp-text)",marginBottom:8 }}>{c.title}</h3>
                <p style={{ fontSize:14,color:"var(--lp-text2)",lineHeight:1.6,margin:0 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section style={{ background:"var(--lp-bg2)",padding:"70px 24px" }} id="features">
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:50 }}>
            <div style={{ marginBottom:16 }}><Badge>{t.solution.badge}</Badge></div>
            <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(24px,4vw,40px)",fontWeight:900,color:"var(--lp-text)",marginBottom:14 }}>{t.solution.title}</h2>
            <p style={{ fontSize:17,color:"var(--lp-text2)",maxWidth:500,margin:"0 auto" }}>{t.solution.subtitle}</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:22 }}>
            {[TrendingUp,CreditCard,WifiOff,Mic,Package,Shield].map((Icon,i)=>(
              <FeatureCard key={i} icon={Icon} title={t.solution.features[i]?.title||""} desc={t.solution.features[i]?.desc||""} delay={i*80}/>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CARTE AFRIQUE + VENDEURS ══ */}
      <section style={{ padding:"70px 24px" }} id="map">
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ display:"flex",flexWrap:"wrap",alignItems:"center",gap:50 }}>
            {/* Photo afrique digitale (image 3) */}
            <div style={{ flex:"1 1 320px",position:"relative",borderRadius:24,overflow:"hidden",height:320,boxShadow:"var(--lp-shadow-lg)" }}>
              <Image src="/images/afrique-digitale.webp" alt="Carte Afrique digitale BCX Finance" fill style={{ objectFit:"cover" }}/>
              <div style={{ position:"absolute",inset:0,background:"rgba(13,27,42,0.35)" }}/>
              <div style={{ position:"absolute",bottom:24,left:24,right:24 }}>
                <p style={{ fontFamily:"Montserrat,sans-serif",fontSize:22,fontWeight:900,color:"#fff",margin:"0 0 4px" }}>12 pays couverts</p>
                <p style={{ fontSize:14,color:"rgba(255,255,255,0.8)",margin:0 }}>50 000+ commerçants actifs</p>
              </div>
            </div>

            {/* Droite : texte + carte SVG */}
            <div style={{ flex:"1 1 300px" }}>
              <div style={{ marginBottom:16 }}><Badge>{t.map.badge}</Badge></div>
              <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(22px,4vw,36px)",fontWeight:900,color:"var(--lp-text)",marginBottom:14 }}>{t.map.title}</h2>
              <p style={{ fontSize:16,color:"var(--lp-text2)",lineHeight:1.7,marginBottom:24 }}>{t.map.subtitle}</p>
              <AfriqueMap/>
            </div>
          </div>
        </div>
      </section>

      {/* ══ COMMENT ÇA MARCHE ══ */}
      <section style={{ background:"var(--lp-bg2)",padding:"70px 24px" }} id="how">
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:50 }}>
            <div style={{ marginBottom:16 }}><Badge>{t.howItWorks.badge}</Badge></div>
            <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(24px,4vw,40px)",fontWeight:900,color:"var(--lp-text)" }}>{t.howItWorks.title}</h2>
          </div>

          {/* Photo vendeur (image 2) intercalée */}
          <div style={{ display:"flex",flexWrap:"wrap",alignItems:"center",gap:48 }}>
            <div style={{ flex:"1 1 260px",borderRadius:24,overflow:"hidden",height:300,position:"relative",boxShadow:"var(--lp-shadow-lg)" }}>
              <Image src="/images/commercant-epicerie.jpg" alt="Commerçant africain avec tablette" fill style={{ objectFit:"cover" }}/>
              <div style={{ position:"absolute",inset:0,background:"linear-gradient(to right,transparent 60%,rgba(13,27,42,0.3))" }}/>
            </div>
            <div style={{ flex:"1 1 320px",display:"flex",flexDirection:"column",gap:32 }}>
              {t.howItWorks.steps.map((step,i)=>(
                <div key={i} className="fade-in" style={{ animationDelay:`${i*120}ms`,display:"flex",gap:20,alignItems:"flex-start" }}>
                  <div style={{ fontFamily:"Montserrat,sans-serif",fontSize:40,fontWeight:900,color:"var(--lp-gold)",lineHeight:1,minWidth:56 }}>{step.num}</div>
                  <div>
                    <h3 style={{ fontFamily:"Montserrat,sans-serif",fontSize:18,fontWeight:700,color:"var(--lp-text)",marginBottom:6 }}>{step.title}</h3>
                    <p style={{ fontSize:14,color:"var(--lp-text2)",lineHeight:1.7,margin:0 }}>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ TÉMOIGNAGES avec photo vendeuse marché ══ */}
      <section style={{ padding:"70px 24px" }} id="testimonials">
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:50 }}>
            <div style={{ marginBottom:16 }}><Badge>{t.testimonials.badge}</Badge></div>
            <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(24px,4vw,40px)",fontWeight:900,color:"var(--lp-text)" }}>{t.testimonials.title}</h2>
          </div>

          {/* Grande photo vendeuse marché + carte témoignage principale */}
          <div style={{ display:"flex",flexWrap:"wrap",gap:24,marginBottom:24 }}>
            <div style={{ flex:"1 1 280px",borderRadius:24,overflow:"hidden",minHeight:280,position:"relative",boxShadow:"var(--lp-shadow-lg)" }}>
              <Image src="/images/vendeuse-marche.webp" alt="Vendeuse au marché africain" fill style={{ objectFit:"cover" }}/>
              <div style={{ position:"absolute",inset:0,background:"linear-gradient(to top,rgba(13,27,42,0.85) 0%,transparent 50%)" }}/>
              <div style={{ position:"absolute",bottom:20,left:20,right:20 }}>
                <div style={{ display:"flex",gap:3,marginBottom:8 }}>
                  {[1,2,3,4,5].map(s=><Star key={s} size={14} fill="#d4af37" color="#d4af37"/>)}
                </div>
                <p style={{ fontSize:14,color:"rgba(255,255,255,0.9)",fontStyle:"italic",margin:"0 0 12px" }}>«&nbsp;{t.testimonials.items[0].quote}&nbsp;»</p>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <AvatarInits initials={t.testimonials.items[0].initials} size={36}/>
                  <div>
                    <p style={{ fontWeight:700,color:"#fff",fontSize:14,margin:0 }}>{t.testimonials.items[0].name}</p>
                    <p style={{ fontSize:12,color:"#d4af37",margin:0 }}>{t.testimonials.items[0].role} · {t.testimonials.items[0].city}</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ flex:"1 1 280px",display:"flex",flexDirection:"column",gap:20 }}>
              {t.testimonials.items.slice(1).map((item,i)=>(
                <div key={i} className="fade-in" style={{ animationDelay:`${i*150}ms`,background:"var(--lp-surface)",borderRadius:20,border:"1px solid var(--lp-border)",padding:"24px",boxShadow:"var(--lp-shadow)",flex:1 }}>
                  <div style={{ display:"flex",gap:3,marginBottom:12 }}>{[1,2,3,4,5].map(s=><Star key={s} size={13} fill="#d4af37" color="#d4af37"/>)}</div>
                  <p style={{ fontSize:14,color:"var(--lp-text)",lineHeight:1.7,marginBottom:16,fontStyle:"italic" }}>«&nbsp;{item.quote}&nbsp;»</p>
                  <div style={{ display:"flex",alignItems:"center",gap:10,paddingTop:14,borderTop:"1px solid var(--lp-border)" }}>
                    <AvatarInits initials={item.initials} size={38}/>
                    <div><p style={{ fontWeight:700,color:"var(--lp-text)",fontSize:14,margin:0 }}>{item.name}</p><p style={{ fontSize:12,color:"#d4af37",margin:0,fontWeight:600 }}>{item.role}</p><p style={{ fontSize:11,color:"var(--lp-text3)",margin:0 }}>{item.city}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ TARIFS ══ */}
      <section style={{ background:"var(--lp-bg2)",padding:"70px 24px" }} id="pricing">
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:50 }}>
            <div style={{ marginBottom:16 }}><Badge>{t.pricing.badge}</Badge></div>
            <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(24px,4vw,40px)",fontWeight:900,color:"var(--lp-text)",marginBottom:14 }}>{t.pricing.title}</h2>
            <p style={{ fontSize:17,color:"var(--lp-text2)",maxWidth:500,margin:"0 auto" }}>{t.pricing.subtitle}</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:22,maxWidth:680,margin:"0 auto" }}>
            {t.pricing.plans.map((plan,i)=>(
              <div key={i} style={{ background:plan.best?"#0d1b2a":"var(--lp-surface)",border:plan.best?"2px solid #d4af37":`1px solid var(--lp-border)`,borderRadius:22,padding:"32px 26px",boxShadow:plan.best?"0 20px 60px rgba(212,175,55,0.25)":"var(--lp-shadow)",position:"relative" }}>
                {plan.best&&<div style={{ position:"absolute",top:-13,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,fontSize:11,padding:"4px 14px",borderRadius:99 }}>⭐ Recommandé</div>}
                <div style={{ fontFamily:"Montserrat,sans-serif",fontSize:20,fontWeight:700,color:plan.best?"#fff":"var(--lp-text)",marginBottom:4 }}>{plan.name}</div>
                <div style={{ display:"flex",alignItems:"baseline",gap:4,marginBottom:8 }}>
                  <span style={{ fontFamily:"Montserrat,sans-serif",fontSize:36,fontWeight:900,color:plan.best?"#fed65b":"var(--lp-gold)" }}>{plan.price}</span>
                  <span style={{ fontSize:13,color:plan.best?"rgba(255,255,255,0.5)":"var(--lp-text3)" }}>{plan.period}</span>
                </div>
                <p style={{ fontSize:13,color:plan.best?"rgba(255,255,255,0.65)":"var(--lp-text2)",marginBottom:22 }}>{plan.desc}</p>
                <ul style={{ listStyle:"none",padding:0,margin:"0 0 24px",display:"flex",flexDirection:"column",gap:10 }}>
                  {plan.features.map((f,j)=>(
                    <li key={j} style={{ display:"flex",alignItems:"center",gap:8,fontSize:13,color:plan.best?"rgba(255,255,255,0.85)":"var(--lp-text)" }}>
                      <Check size={14} style={{ color:"#d4af37",flexShrink:0 }}/> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" style={{ display:"block",textAlign:"center",padding:"13px",borderRadius:99,fontWeight:700,fontSize:14,textDecoration:"none",...(plan.best?{background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a"}:{border:"1px solid var(--lp-border)",color:"var(--lp-text)",background:"transparent"}) }}>{plan.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA FINAL ══ */}
      <section style={{ background:"#0d1b2a",padding:"70px 24px" }}>
        <div style={{ maxWidth:660,margin:"0 auto",textAlign:"center" }}>
          <div style={{ fontSize:44,marginBottom:16 }}>🚀</div>
          <h2 style={{ fontFamily:"Montserrat,sans-serif",fontSize:"clamp(26px,4vw,44px)",fontWeight:900,color:"#fff",marginBottom:14 }}>Prêt à transformer votre commerce ?</h2>
          <p style={{ fontSize:17,color:"rgba(255,255,255,0.6)",marginBottom:30 }}>Rejoignez 50 000 commerçants qui gèrent leurs finances avec BCX Finance.</p>
          <div style={{ display:"flex",flexWrap:"wrap",justifyContent:"center",gap:12 }}>
            <Link href="/register" style={{ padding:"16px 36px",borderRadius:99,background:"linear-gradient(135deg,#d4af37,#fed65b)",color:"#0d1b2a",fontWeight:700,fontSize:16,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:8 }}>
              Commencer gratuitement <ArrowRight size={20}/>
            </Link>
            <Link href="/login" style={{ padding:"16px 36px",borderRadius:99,border:"1px solid rgba(255,255,255,0.2)",color:"#fff",fontWeight:600,fontSize:16,textDecoration:"none" }}>{t.nav.login}</Link>
          </div>
          <div style={{ display:"flex",justifyContent:"center",gap:28,marginTop:32,flexWrap:"wrap" }}>
            {["Mode hors-ligne","100% sécurisé","Gratuit pour toujours"].map(l=>(
              <span key={l} style={{ fontSize:13,color:"rgba(255,255,255,0.4)",display:"flex",alignItems:"center",gap:5 }}>✦ {l}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer style={{ background:"var(--lp-bg)",borderTop:"1px solid var(--lp-border)",padding:"50px 24px 24px" }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ display:"flex",flexWrap:"wrap",gap:36,marginBottom:36 }}>
            <div style={{ flex:"1 1 200px" }}>
              <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12 }}><LogoSVG size={32}/><span style={{ fontFamily:"Montserrat,sans-serif",fontWeight:900,fontSize:17,color:"var(--lp-text)" }}>BCX <span style={{ color:"#d4af37" }}>Finance</span></span></div>
              <p style={{ fontSize:13,color:"var(--lp-text2)",lineHeight:1.7,maxWidth:210 }}>{t.footer.tagline}</p>
            </div>
            {[["Produit",t.footer.links.product],["Entreprise",t.footer.links.company],["Support",t.footer.links.support]].map(([titre,liens])=>(
              <div key={titre} style={{ flex:"1 1 120px" }}>
                <h4 style={{ fontFamily:"Montserrat,sans-serif",fontWeight:700,fontSize:12,color:"var(--lp-text)",marginBottom:12,textTransform:"uppercase",letterSpacing:1 }}>{titre}</h4>
                <ul style={{ listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:8 }}>
                  {liens.map(l=><li key={l}><a href="#" style={{ fontSize:13,color:"var(--lp-text2)",textDecoration:"none" }} onMouseEnter={e=>e.target.style.color="#d4af37"} onMouseLeave={e=>e.target.style.color="var(--lp-text2)"}>{l}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ borderTop:"1px solid var(--lp-border)",paddingTop:18,display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:12 }}>
            <p style={{ fontSize:12,color:"var(--lp-text3)",margin:0 }}>{t.footer.copyright}</p>
            <div style={{ display:"flex",gap:10 }}>
              {LANGS.map(l=>(
                <button key={l.code} onClick={()=>changeLang(l.code)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:12,color:lang===l.code?"var(--lp-gold)":"var(--lp-text3)",fontWeight:lang===l.code?700:400 }}>{l.flag} {l.label}</button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
