"use client";

import { motion } from "framer-motion";
import { LockKeyhole, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BASE_PATH } from "@/lib/base-path";

export default function LoginPanel() {
  const router = useRouter();
  const [username, setUsername] = useState("varialbe");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch(`${BASE_PATH}/api/login`, { // Das lassen wir so, damit der API-Call an /auth/api/login geht
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });

        setLoading(false);

        if (!response.ok) {
          const data = (await response.json()) as { error?: string };
          setError(data.error ?? "Login fehlgeschlagen.");
          return;
        }

        // --- HIER WAR DER FEHLER ---
        // Wir löschen ${BASE_PATH}, Next.js macht den Rest.
        router.push("/dashboard"); 
        router.refresh();
  }


  
  return (
    <main className="auth-shell">
      <motion.section
        className="login-panel"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="mark">
          <Sparkles size={18} />
          <span>VARIALBE AUTH</span>
        </div>
        <h1>Fashion-Verifizierung fuer Reseller</h1>
        <p className="muted">Einloggen, Artikel scannen, Zertifikate teilen.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </label>
          <label>
            Passwort
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              placeholder="39dn__dindun37"
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-button" disabled={loading} type="submit">
            <LockKeyhole size={18} />
            {loading ? "Pruefe..." : "Einloggen"}
          </button>
        </form>
      </motion.section>
    </main>
  );
}
