"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, ArrowRight, User, ShoppingBag } from "lucide-react";
import Toast, { useToast } from "@/components/Toast";
import { saveMerchantInfo, markOnboarded } from "@/lib/localStore";

export default function PageOnboarding() {
  const router = useRouter();
  const { toast, showToast } = useToast();
  const [form, setForm]   = useState({ firstName:"", lastName:"", businessName:"", city:"" });
  const [erreur, setErreur] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.businessName.trim()) {
      setErreur("Veuillez renseigner votre prénom et le nom de votre commerce.");
      showToast("❌ Veuillez remplir les champs obligatoires", "error");
      return;
    }
    const initials = `${form.firstName[0]||""}${form.lastName[0]||""}`.toUpperCase();
    saveMerchantInfo({
      firstName:    form.firstName.trim(),
      lastName:     form.lastName.trim(),
      fullName:     `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
      businessName: form.businessName.trim(),
      city:         form.city.trim() || "Ma ville",
      role:         "Gérant(e)",
      initials,
    });
    markOnboarded();
    showToast("✅ Compte configuré ! Bienvenue sur BCX Finance", "success", 2000);
    setTimeout(() => router.push("/accueil"), 1000);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-background)] px-5">

      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-primary)]">
          <Landmark size={32} className="text-[var(--color-secondary-light)]"/>
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--color-primary)]">BCX Finance</h1>
        <p className="text-center text-sm text-[var(--color-on-surface-soft)]">
          Bienvenue ! Dites-nous qui vous êtes pour commencer.
        </p>
      </div>

      {/* Carte formulaire */}
      <div className="w-full max-w-sm rounded-[var(--radius-card-lg)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Votre prénom <span className="text-[var(--color-danger)]">*</span>
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-outline)]"/>
              <input type="text" name="firstName" value={form.firstName} onChange={handleChange}
                placeholder="Ex: Aminata"
                className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] py-3 pl-9 pr-4 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold">Votre nom de famille</label>
            <input type="text" name="lastName" value={form.lastName} onChange={handleChange}
              placeholder="Ex: Traoré"
              className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Nom de votre commerce <span className="text-[var(--color-danger)]">*</span>
            </label>
            <div className="relative">
              <ShoppingBag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-outline)]"/>
              <input type="text" name="businessName" value={form.businessName} onChange={handleChange}
                placeholder="Ex: Boutique Aminata Tissus"
                className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] py-3 pl-9 pr-4 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold">Votre ville</label>
            <input type="text" name="city" value={form.city} onChange={handleChange}
              placeholder="Ex: Ouagadougou"
              className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"/>
          </div>

          {erreur && (
            <p className="rounded-[var(--radius-button)] bg-[var(--color-danger-bg)] px-4 py-2 text-sm text-[var(--color-danger)]">
              {erreur}
            </p>
          )}

          <button type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white transition-transform active:scale-95">
            Commencer <ArrowRight size={20}/>
          </button>
        </form>
      </div>

      <p className="mt-6 max-w-xs text-center text-xs text-[var(--color-outline)]">
        Vos informations restent sur votre appareil. BCX Finance ne les envoie nulle part sans votre accord.
      </p>

      {/* Toast de confirmation */}
      <Toast toast={toast}/>
    </div>
  );
}
