"use client";
import {BarChart3, FileCheck2, Lock, Mail, ShieldCheck} from "lucide-react";
import {FormEvent, useState} from "react";
import {Banner, Button, TextField} from "@/components/ui";
import {BrandLogo} from "@/components/BrandLogo";
import {useAdminAuthController} from "@/controllers/AdminPortalUIController";
import styles from "./login.module.css";

/** AdminPortalUI: Administrator Log In (FR-33). Talks only to AdminPortalUIController. */
export default function AdminLoginPage() {
  const auth = useAdminAuthController();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const outcome = await auth.logIn(email, password);
    if (!outcome.ok) {
      setError(outcome.message);
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.brandPanel} aria-hidden>
        <BrandLogo decorative />
        <div>
          <h1 className={styles.headline}>Administrator portal</h1>
          <p className={styles.lead}>Manage user accounts, review merchant applications and view system reports. Users&apos; private budgets and transactions are never shown here.</p>
        </div>
        <ul className={styles.points}>
          <li className={styles.point}><ShieldCheck size={18} /> Authorised administrators only</li>
          <li className={styles.point}><FileCheck2 size={18} /> Merchant applications reviewed in one place</li>
          <li className={styles.point}><BarChart3 size={18} /> Aggregate statistics, exportable as CSV</li>
        </ul>
      </section>
      <section className={styles.formPanel}>
        <form className={styles.form} onSubmit={submit} noValidate>
          <div className={styles.formBrand}><BrandLogo compact /></div>
          <div>
            <h2 className={styles.title}>Log in</h2>
            <p className={styles.subtitle}>Use your administrator account.</p>
          </div>
          {error ? <Banner tone="danger" message={error} onClose={() => setError("")} /> : null}
          <TextField label="Email" type="email" icon={Mail} value={email} onChange={setEmail} autoComplete="username" placeholder="admin@example.com" autoFocus />
          <TextField label="Password" type="password" icon={Lock} value={password} onChange={setPassword} autoComplete="current-password" />
          <Button type="submit" block loading={loading}>Log In</Button>
        </form>
      </section>
    </main>
  );
}
