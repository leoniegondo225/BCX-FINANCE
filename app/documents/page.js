/*
  ============================================================
  PAGE : Documents ("/documents")
  Upload fictif fonctionnel, recherche active, état vide.
  ============================================================
*/

"use client";

import { useState, useEffect } from "react";
import { Search, Receipt, ShieldCheck, Landmark, FileText,
         Image as ImageIcon, FileSpreadsheet, Plus, Cloud, Upload, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Badge from "@/components/Badge";
import { documentCategories, documents as mockDocuments, storageStatus } from "@/lib/mock-data";

const TYPE_ICONS = { PDF: FileText, Image: ImageIcon, Tableur: FileSpreadsheet };
const CATEGORY_ICONS = { ventes: Receipt, fiscal: ShieldCheck, banque: Landmark };
const STATUS_BADGE = {
  verifie:    { text: "Vérifié",    color: "success" },
  en_attente: { text: "En attente", color: "warning" },
  refuse:     { text: "Refusé",     color: "danger"  },
};

const STORAGE_KEY = "bcx_documents";

function getStoredDocs() {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}

function saveDoc(doc) {
  if (typeof window === "undefined") return;
  const current = getStoredDocs();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([doc, ...current]));
}

export default function PageDocuments() {
  const [recherche, setRecherche] = useState("");
  const [documents, setDocuments] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ name: "", type: "PDF" });
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  useEffect(() => {
    setDocuments([...getStoredDocs(), ...mockDocuments]);
  }, []);

  // Filtrage par recherche
  const filtres = documents.filter((d) =>
    d.name.toLowerCase().includes(recherche.toLowerCase()) ||
    d.type.toLowerCase().includes(recherche.toLowerCase()) ||
    (STATUS_BADGE[d.status]?.text || "").toLowerCase().includes(recherche.toLowerCase())
  );

  function handleUploadSubmit(e) {
    e.preventDefault();
    if (!uploadForm.name.trim()) return;
    setUploading(true);
    setTimeout(() => {
      const nouveau = {
        id: `doc-${Date.now()}`,
        name: uploadForm.name.trim().includes(".") ? uploadForm.name.trim() : `${uploadForm.name.trim()}.pdf`,
        date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }),
        size: "—",
        type: uploadForm.type,
        status: "en_attente",
      };
      saveDoc(nouveau);
      setDocuments((prev) => [nouveau, ...prev]);
      setUploading(false);
      setUploaded(true);
      setTimeout(() => { setShowUpload(false); setUploaded(false); setUploadForm({ name: "", type: "PDF" }); }, 1000);
    }, 1200);
  }

  return (
    <AppShell title="Documents">
      <div className="space-y-6">

        {/* ── RECHERCHE ── */}
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-outline)]" />
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un fichier, un type, un statut..."
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] bg-[var(--color-surface)] py-3 pl-11 pr-4 text-sm focus:border-[var(--color-primary)] focus:outline-none"
          />
          {recherche && (
            <button onClick={() => setRecherche("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X size={16} className="text-[var(--color-outline)]" />
            </button>
          )}
        </div>

        {/* ── CATÉGORIES (masquées si recherche active) ── */}
        {!recherche && (
          <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {documentCategories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] || FileText;
              return (
                <Card key={cat.id} className="border-l-4 border-[var(--color-secondary-light)]">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] text-[var(--color-primary)]">
                      <Icon size={20} />
                    </div>
                    <span className="font-display text-xl font-bold text-[var(--color-primary)]">{cat.count}</span>
                  </div>
                  <p className="text-sm font-bold">{cat.label}</p>
                  <p className="text-xs text-[var(--color-on-surface-soft)]">{cat.info}</p>
                </Card>
              );
            })}
          </section>
        )}

        {/* ── LISTE DES FICHIERS ── */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {recherche ? `Résultats (${filtres.length})` : "Fichiers récents"}
            </h3>
          </div>

          {filtres.length === 0 ? (
            <Card className="py-12 text-center">
              <p className="text-4xl">{recherche ? "🔍" : "📂"}</p>
              <p className="mt-3 font-display font-bold">
                {recherche ? "Aucun fichier trouvé" : "Aucun document ajouté"}
              </p>
              <p className="mt-1 text-sm text-[var(--color-on-surface-soft)]">
                {recherche ? "Essayez un autre mot-clé." : "Appuyez sur + pour ajouter votre premier document."}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtres.map((doc) => {
                const Icon = TYPE_ICONS[doc.type] || FileText;
                const badge = STATUS_BADGE[doc.status];
                return (
                  <Card key={doc.id} className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-soft)] text-[var(--color-on-surface-soft)]">
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{doc.name}</p>
                      <p className="text-xs text-[var(--color-on-surface-soft)]">{doc.date} · {doc.size}</p>
                    </div>
                    {badge && <Badge text={badge.text} color={badge.color} />}
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* ── ESPACE DE STOCKAGE ── */}
        {!recherche && (
          <section>
            <div className="flex items-center gap-4 rounded-[var(--radius-card-lg)] bg-[var(--color-primary)] p-5 text-white">
              <Cloud size={36} className="text-white/30" />
              <div className="flex-1">
                <p className="mb-1 text-sm font-bold">Espace de stockage</p>
                <div className="h-2 w-full rounded-[var(--radius-pill)] bg-white/20">
                  <div className="h-full rounded-[var(--radius-pill)] bg-[var(--color-secondary-light)]" style={{ width: `${storageStatus.percent}%` }} />
                </div>
                <p className="mt-1 text-xs text-white/70">
                  {storageStatus.usedGb} Go sur {storageStatus.totalGb} Go utilisés ({storageStatus.percent}%)
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── MODAL UPLOAD ── */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={() => setShowUpload(false)}>
          <div className="w-full max-w-md rounded-t-[var(--radius-card-lg)] bg-white p-6 md:rounded-[var(--radius-card-lg)]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Ajouter un document</h3>
              <button onClick={() => setShowUpload(false)}><X size={22} /></button>
            </div>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold">Nom du fichier *</label>
                <input
                  type="text"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Ex: Recu_Vente_Juin_2026"
                  required
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">Type de fichier</label>
                <select
                  value={uploadForm.type}
                  onChange={(e) => setUploadForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-soft)] px-4 py-3 text-sm"
                >
                  <option value="PDF">PDF</option>
                  <option value="Image">Image (photo)</option>
                  <option value="Tableur">Tableur Excel</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={uploading}
                className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] py-4 font-display font-bold text-white disabled:opacity-60"
              >
                {uploaded ? "✅ Ajouté !" : uploading ? "Envoi en cours..." : <><Upload size={18} /> Ajouter le document</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bouton flottant + */}
      <button
        onClick={() => setShowUpload(true)}
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-[var(--shadow-card)] transition-transform hover:scale-110 active:scale-95 md:bottom-8 md:right-8"
        aria-label="Ajouter un document"
      >
        <Plus size={26} />
      </button>
    </AppShell>
  );
}
