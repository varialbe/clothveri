"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Boxes,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  UploadCloud,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DragEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/base-path";
import type { SerializedProduct } from "@/lib/types";

type Props = {
  initialProducts: SerializedProduct[];
  username: string;
};

export default function DashboardClient({ initialProducts, username }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState(initialProducts);
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [queryType, setQueryType] = useState<"BUYER" | "SELLER">("BUYER");
  const [contextPrice, setContextPrice] = useState("");
  const [contextDescription, setContextDescription] = useState("");

  const previews = useMemo(
    () =>
      files.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file)
      })),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  function addFiles(selectedFiles: FileList | File[]) {
    const incoming = Array.from(selectedFiles).filter((file) => file.type.startsWith("image/"));
    setFiles((current) => [...current, ...incoming]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    addFiles(event.dataTransfer.files);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!files.length) {
      setError("Bitte mindestens ein Bild auswaehlen.");
      return;
    }

    setError("");
    setLoading(true);

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    // --- NEU: Kontext-Daten anhängen ---
    formData.append("queryType", queryType);
    if (contextPrice) formData.append("contextPrice", contextPrice);
    if (contextDescription) formData.append("contextDescription", contextDescription);

    const response = await fetch(`${BASE_PATH}/api/upload`, {
      method: "POST",
      body: formData
    });

    setLoading(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Scan fehlgeschlagen.");
      return;
    }

    const data = (await response.json()) as { product: SerializedProduct };
    setProducts((current) => [data.product, ...current]);
    
    // Reset nach erfolgreichem Upload
    setFiles([]);
    setContextPrice("");
    setContextDescription("");
  }

  async function generateApiKey() {
    setApiKey("");
    const response = await fetch(`${BASE_PATH}/api/api-key/generate`, {
      method: "POST"
    });

    if (!response.ok) {
      setError("API-Key konnte nicht erstellt werden.");
      return;
    }

    const data = (await response.json()) as { apiKey: string };
    setApiKey(data.apiKey);
  }

  async function logout() {
    await fetch(`${BASE_PATH}/api/logout`, { method: "POST" });
    router.push(`${BASE_PATH}/login`);
    router.refresh();
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div>
          <div className="mark compact">
            <ShieldCheck size={17} />
            <span>VARIALBE AUTH</span>
          </div>
          <h1>Guten Scan, {username}</h1>
        </div>
        <button className="ghost-button" onClick={logout} type="button">
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="dashboard-grid">
        <motion.form
          className="upload-zone"
          onSubmit={handleUpload}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div
            className={dragActive ? "drop-target active" : "drop-target"}
            onClick={() => inputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
          >
            <UploadCloud size={34} />
            <h2>Bilder hineinziehen</h2>
            <p>Front, Rueckseite, Logos, Naehte und Waschetiketten zusammen hochladen.</p>
            <input
              ref={inputRef}
              hidden
              multiple
              accept="image/*"
              type="file"
              onChange={(event) => {
                if (event.target.files) {
                  addFiles(event.target.files);
                }
              }}
            />
          </div>

          {files.length ? (
            <div className="preview-strip">
              {previews.map((preview, index) => (
                <div className="preview-tile" key={`${preview.name}-${preview.url}`}>
                  <img alt={preview.name} src={preview.url} />
                  <button
                    type="button"
                    aria-label="Bild entfernen"
                    onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          {/* --- NEU: Kontext-Eingaben --- */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '16px 0' }}>
            
            {/* Toggle Switch */}
            <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
              <button
                type="button"
                onClick={() => setQueryType("BUYER")}
                style={{ flex: 1, padding: '8px', fontSize: '14px', fontWeight: 500, borderRadius: '6px', background: queryType === "BUYER" ? 'white' : 'transparent', boxShadow: queryType === "BUYER" ? '0 1px 2px rgba(0,0,0,0.05)' : 'none', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                🕵️‍♂️ Buyer Check
              </button>
              <button
                type="button"
                onClick={() => setQueryType("SELLER")}
                style={{ flex: 1, padding: '8px', fontSize: '14px', fontWeight: 500, borderRadius: '6px', background: queryType === "SELLER" ? 'white' : 'transparent', boxShadow: queryType === "SELLER" ? '0 1px 2px rgba(0,0,0,0.05)' : 'none', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                💰 Seller Tool
              </button>
            </div>

            {/* Preis & Beschreibung */}
            <input
              type="number"
              placeholder={queryType === "BUYER" ? "Angebotspreis in EUR (optional)" : "Wunschpreis in EUR (optional)"}
              value={contextPrice}
              onChange={(e) => setContextPrice(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '14px' }}
            />
            <textarea
              placeholder="Artikelbeschreibung oder Notizen des Verkäufers..."
              value={contextDescription}
              onChange={(e) => setContextDescription(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', minHeight: '80px', resize: 'vertical', outline: 'none', fontSize: '14px', fontFamily: 'inherit' }}
            />
          </div>
          {/* --- ENDE NEU --- */}

          {error ? <p className="error-text">{error}</p> : null}
          <button className="primary-button wide" disabled={loading} type="submit">
            {loading ? <Loader2 className="spin" size={18} /> : <BadgeCheck size={18} />}
            {loading ? "Gemini prueft..." : "Scan starten"}
          </button>

          {loading ? <ScanSkeleton /> : null}
        </motion.form>

        <motion.aside
          className="api-panel"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
        >
          <KeyRound size={24} />
          <h2>API-Zugang</h2>
          <p>Produktdaten abrufen ueber:</p>
          <code>GET {BASE_PATH}/api/v1/product/:id</code>
          <button className="secondary-button" onClick={generateApiKey} type="button">
            API-Key generieren
          </button>
          {apiKey ? (
            <button className="key-output" onClick={() => navigator.clipboard.writeText(apiKey)} type="button">
              <span>{apiKey}</span>
              <Copy size={16} />
            </button>
          ) : null}
        </motion.aside>
      </section>

      <section className="history-head">
        <div>
          <p className="eyebrow">History</p>
          <h2>Gespeicherte Scans</h2>
        </div>
        <span>{products.length} Produkte</span>
      </section>

      <section className="bento-grid">
        <AnimatePresence>
          {products.map((product, index) => (
            <ProductCard index={index} key={product.id} product={product} />
          ))}
        </AnimatePresence>
        {!products.length ? (
          <div className="empty-state">
            <Boxes size={32} />
            <p>Noch keine Scans gespeichert.</p>
          </div>
        ) : null}
      </section>
    </main>
  );
}

function ProductCard({ product, index }: { product: SerializedProduct; index: number }) {
  // Wir nehmen das Bild und klatschen den BASE_PATH (/auth) davor
  const rawImage = product.images[0]?.cloudinary_url;
  // Wir schneiden den reinen Dateinamen aus dem Pfad (z.B. "123.webp")
  const filename = rawImage ? rawImage.split('/').pop() : null;
  // Wir leiten die URL über unsere neue API-Route
  const image = filename ? `${BASE_PATH}/api/images/${filename}` : null;return (
    <motion.article
      className={index % 5 === 0 ? "scan-card wide-card" : "scan-card"}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.28 }}
      layout
    >
      {/* --- HIER IST DAS UPDATE --- */}
      {image ? (
        <div className="product-image-container">
          <img className="product-image" alt={product.brand} src={image} />
        </div>
      ) : null}
      {/* --- ENDE UPDATE --- */}
      
      <div className="scan-content">
        <div className="scan-meta">
          <span className={product.is_authentic ? "pill authentic" : "pill danger"}>
            {product.is_authentic ? "KI Verified" : "Review Needed"}
          </span>
          <span>{new Date(product.created_at).toLocaleDateString("de-DE")}</span>
        </div>
        <h3>{product.brand}</h3>
        <p className="model">{product.model_season}</p>
        <p>{product.authenticity_reason}</p>
        <div className="price-row">
          <span>Schnell: {product.resell_price_quick} EUR</span>
          <span>Max: {product.resell_price_max} EUR</span>
        </div>
        <div className="action-row">
          <a href={`${BASE_PATH}/cert/${product.id}`} target="_blank" rel="noreferrer">
            Zertifikat
            <ExternalLink size={15} />
          </a>
          <code>{product.id}</code>
        </div>
      </div>
    </motion.article>
  );
}

function ScanSkeleton() {
  return (
    <div className="skeleton-wrap" aria-label="Analyse laeuft">
      <div className="skeleton-line" />
      <div className="skeleton-line short" />
      <div className="skeleton-grid">
        <div />
        <div />
        <div />
      </div>
    </div>
  );
}
