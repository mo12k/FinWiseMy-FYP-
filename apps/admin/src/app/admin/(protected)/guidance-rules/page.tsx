"use client";
import {Save} from "lucide-react";
import {FormEvent, useState} from "react";
import {Banner, Button, PageHeader, Section, TextField} from "@/components/ui";
import {GuidanceForm, useGuidanceRulesController} from "@/controllers/AdminPortalUIController";
import styles from "./guidance.module.css";

/**
 * AdminPortalUI: Guidance Rules (UC-22, FR-37): default 50/30/20 allocation and the minimum savings percentage.
 * Error rule: a problem with ONE field (M2, M4) is shown under that field; a problem with the form as a whole
 * (M3, the three do not total 100%) is shown under the form, just above Save. Success is a banner at the top.
 */
export default function GuidanceRulesPage() {
  const controller = useGuidanceRulesController();
  const {current} = controller;
  const [form, setForm] = useState<GuidanceForm>({needs: String(current.needs), wants: String(current.wants), savings: String(current.savings), minSavings: String(current.minSavings)});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [fieldError, setFieldError] = useState<{field: keyof GuidanceForm; message: string} | null>(null);
  const [formError, setFormError] = useState("");
  const total = (["needs", "wants", "savings"] as const).reduce((sum, name) => sum + (Number(form[name]) || 0), 0);
  const errorFor = (field: keyof GuidanceForm) => (fieldError?.field === field ? fieldError.message : undefined);

  const set = (name: keyof GuidanceForm) => (value: string) => {
    setForm(currentForm => ({...currentForm, [name]: value}));
    if (fieldError?.field === name) setFieldError(null);
    setFormError("");
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSuccess("");
    setFieldError(null);
    setFormError("");
    setSaving(true);
    const outcome = await controller.save(form);
    setSaving(false);
    if (outcome.ok) setSuccess(outcome.message ?? "");
    else if (outcome.field === "total") setFormError(outcome.message);
    else setFieldError({field: outcome.field as keyof GuidanceForm, message: outcome.message});
  }

  return (
    <>
      <PageHeader title="Guidance Rules" subtitle="Default spending allocation and the minimum savings percentage. Users with a custom allocation keep theirs." />
      {success ? <div className={styles.banner}><Banner tone="success" message={success} onClose={() => setSuccess("")} /></div> : null}
      <form onSubmit={submit} noValidate className={styles.form}>
        <Section title="Default allocation" description="Percentages of income, as whole numbers.">
          <div className={styles.grid}>
            <TextField label="Needs (%)" value={form.needs} onChange={set("needs")} error={errorFor("needs")} />
            <TextField label="Wants (%)" value={form.wants} onChange={set("wants")} error={errorFor("wants")} />
            <TextField label="Savings (%)" value={form.savings} onChange={set("savings")} error={errorFor("savings")} />
          </div>
          <div className={styles.total} aria-live="polite">Total: <strong>{total}%</strong></div>
        </Section>
        <Section title="Minimum savings" description="The default savings percentage cannot go below this.">
          <div className={styles.grid}>
            <TextField label="Minimum savings (%)" value={form.minSavings} onChange={set("minSavings")} error={errorFor("minSavings")} />
          </div>
        </Section>
        {formError ? <Banner tone="danger" message={formError} /> : null}
        <div><Button type="submit" icon={Save} loading={saving}>Save</Button></div>
      </form>
    </>
  );
}
