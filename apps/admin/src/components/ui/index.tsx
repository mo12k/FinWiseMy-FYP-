"use client";
import {AlertTriangle, ArrowLeft, CheckCircle2, Eye, EyeOff, Inbox, Info, LucideIcon, Search, X, XCircle} from "lucide-react";
import Link from "next/link";
import {ReactNode, useEffect, useId, useRef, useState} from "react";
import styles from "./ui.module.css";

/**
 * FinWiseMY admin design system. Pages import components from "@/components/ui" only.
 * NFR-11: status is always shown with text AND an icon, never colour alone.
 */

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

/* ---------- Button ---------- */
type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export function Button({children, variant = "primary", loading = false, disabled = false, block = false, small = false, wide = false, icon: IconComponent, type = "button", onClick}: {
  children: ReactNode; variant?: ButtonVariant; loading?: boolean; disabled?: boolean; block?: boolean; small?: boolean; wide?: boolean;
  icon?: LucideIcon; type?: "button" | "submit"; onClick?: () => void;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading}
      className={cx(styles.button, styles[variant], block && styles.block, small && styles.small, wide && styles.wide)}>
      {loading ? <span className={styles.spinner} aria-label="Loading" /> : IconComponent ? <IconComponent size={16} aria-hidden /> : null}
      <span>{children}</span>
    </button>
  );
}

/* ---------- Text field ---------- */
export function TextField({label, value, onChange, error, helper, type = "text", icon: IconComponent, placeholder, autoComplete, multiline = false, autoFocus}: {
  label: string; value: string; onChange: (value: string) => void; error?: string; helper?: string;
  type?: "text" | "email" | "password" | "search"; icon?: LucideIcon; placeholder?: string; autoComplete?: string; multiline?: boolean; autoFocus?: boolean;
}) {
  const id = useId();
  const [hidden, setHidden] = useState(true);
  const messageId = `${id}-message`;
  const inputType = type === "password" ? (hidden ? "password" : "text") : type;
  const shared = {id, value, placeholder, autoComplete, autoFocus, "aria-invalid": !!error, "aria-describedby": error || helper ? messageId : undefined, className: cx(styles.input, multiline && styles.textarea)};
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      <div className={cx(styles.control, multiline && styles.controlMulti, !!error && styles.controlError)}>
        {IconComponent ? <IconComponent size={18} aria-hidden /> : null}
        {multiline
          ? <textarea {...shared} onChange={event => onChange(event.target.value)} rows={3} />
          : <input {...shared} type={inputType} onChange={event => onChange(event.target.value)} />}
        {type === "password" ? (
          <button type="button" className={styles.iconButton} onClick={() => setHidden(value => !value)} aria-label={hidden ? "Show password" : "Hide password"}>
            {hidden ? <Eye size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
          </button>
        ) : null}
      </div>
      {error ? <span id={messageId} className={styles.errorText} role="alert">{error}</span>
        : helper ? <span id={messageId} className={styles.helperText}>{helper}</span> : null}
    </div>
  );
}

export function SelectField({label, value, onChange, options}: {label: string; value: string; onChange: (value: string) => void; options: Array<{value: string; label: string}>}) {
  return (
    <select className={styles.select} aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}

/* ---------- Card, StatusBadge, Banner, EmptyState, PageHeader ---------- */
export function Card({children, padded = true}: {children: ReactNode; padded?: boolean}) {
  return <section className={cx(styles.card, padded && styles.cardPadded)}>{children}</section>;
}

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";
const toneIcon: Record<Tone, LucideIcon> = {success: CheckCircle2, warning: AlertTriangle, danger: XCircle, info: Info, neutral: Info};

export function StatusBadge({tone, label}: {tone: Tone; label: string}) {
  const IconComponent = toneIcon[tone];
  return <span className={cx(styles.badge, styles[`tone-${tone}`])}><IconComponent size={14} aria-hidden />{label}</span>;
}

export function Banner({tone, message, onClose}: {tone: Exclude<Tone, "neutral">; message: string; onClose?: () => void}) {
  const IconComponent = toneIcon[tone];
  return (
    <div className={cx(styles.banner, styles[`tone-${tone}`])} role={tone === "danger" ? "alert" : "status"}>
      <IconComponent size={20} aria-hidden />
      <span className={styles.bannerText}>{message}</span>
      {onClose ? <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close message"><X size={16} aria-hidden /></button> : null}
    </div>
  );
}

export function EmptyState({title, message, action}: {title: string; message?: string; action?: ReactNode}) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}><Inbox size={26} aria-hidden /></span>
      <h3 className={styles.emptyTitle}>{title}</h3>
      {message ? <p className={styles.emptyText}>{message}</p> : null}
      {action}
    </div>
  );
}

export function PageHeader({title, subtitle, actions}: {title: string; subtitle?: string; actions?: ReactNode}) {
  return (
    <header className={styles.pageHeader}>
      <div><h1 className={styles.pageTitle}>{title}</h1>{subtitle ? <p className={styles.pageSubtitle}>{subtitle}</p> : null}</div>
      {actions ? <div className={styles.pageActions}>{actions}</div> : null}
    </header>
  );
}

/* ---------- Data table ---------- */
export type Column<T> = {key: string; header: string; render: (row: T) => ReactNode; strong?: boolean; muted?: boolean; align?: "right"; width?: string};

export function DataTable<T>({rows, columns, rowKey, toolbar, empty, countLabel}: {
  rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; toolbar?: ReactNode; empty: ReactNode; countLabel?: string;
}) {
  return (
    <div className={styles.card}>
      {toolbar || countLabel ? <div className={styles.toolbar}>{toolbar}{countLabel ? <span className={styles.count} aria-live="polite">{countLabel}</span> : null}</div> : null}
      {rows.length === 0 ? empty : (
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead><tr>{columns.map(column => <th key={column.key} scope="col" style={{textAlign: column.align, width: column.width}}>{column.header}</th>)}</tr></thead>
            <tbody>
              {rows.map(row => (
                <tr key={rowKey(row)}>
                  {columns.map(column => <td key={column.key} className={cx(column.strong && styles.cellStrong, column.muted && styles.cellMuted)} style={column.align ? {textAlign: column.align} : undefined}>{column.render(row)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function SearchBox({label, value, onChange, placeholder}: {label: string; value: string; onChange: (value: string) => void; placeholder: string}) {
  return (
    <div className={styles.search}>
      <div className={styles.control}>
        <Search size={18} aria-hidden />
        <input className={styles.input} type="search" aria-label={label} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
      </div>
    </div>
  );
}

export function RowActions({children}: {children: ReactNode}) {
  return <div className={styles.rowActions}>{children}</div>;
}

/* ---------- Confirm dialog ---------- */
type ConfirmDialogProps = {
  open: boolean; title: string; message?: string; confirmLabel: string; danger?: boolean; loading?: boolean;
  reasonLabel?: string; reasonRequiredMessage?: string; onConfirm: (reason: string) => void; onCancel: () => void;
};

/** Confirmation for suspend / reactivate / approve / reject. When reasonLabel is given, a reason is required. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  // Mounted only while open, so the reason field starts empty every time.
  return props.open ? <DialogBody {...props} /> : null;
}

function DialogBody({title, message, confirmLabel, danger = false, loading = false, reasonLabel, reasonRequiredMessage, onConfirm, onCancel}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onCancel(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);
  useEffect(() => { dialogRef.current?.querySelector<HTMLElement>("textarea, button")?.focus(); }, []);

  const confirm = () => {
    if (reasonLabel && !reason.trim()) return setError(reasonRequiredMessage ?? "");
    onConfirm(reason.trim());
  };
  return (
    <div className={styles.overlay} onMouseDown={event => { if (event.target === event.currentTarget) onCancel(); }}>
      <div ref={dialogRef} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId} className={styles.dialogTitle}>{title}</h2>
        {message ? <p className={styles.dialogText}>{message}</p> : null}
        {reasonLabel ? <TextField label={reasonLabel} value={reason} onChange={setReason} error={error} multiline /> : null}
        <div className={styles.dialogActions}>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} loading={loading} onClick={confirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Link that looks like a button ---------- */
export function LinkButton({href, children, variant = "secondary", small = false, wide = false, icon: IconComponent}: {href: string; children: ReactNode; variant?: ButtonVariant; small?: boolean; wide?: boolean; icon?: LucideIcon}) {
  return (
    <Link href={href} className={cx(styles.button, styles[variant], small && styles.small, wide && styles.wide)}>
      {IconComponent ? <IconComponent size={16} aria-hidden /> : null}
      <span>{children}</span>
    </Link>
  );
}

export function BackLink({href, children}: {href: string; children: ReactNode}) {
  return <Link href={href} className={styles.backLink}><ArrowLeft size={16} aria-hidden />{children}</Link>;
}

/* ---------- Stat card ---------- */
export function StatCard({label, value, icon: IconComponent, tone = "primary", hint}: {label: string; value: ReactNode; icon: LucideIcon; tone?: "primary" | "success" | "warning" | "danger" | "info"; hint?: string}) {
  return (
    <div className={cx(styles.card, styles.stat)}>
      <span className={cx(styles.statIcon, styles[`statTone-${tone}`])} aria-hidden><IconComponent size={20} /></span>
      <div>
        <div className={styles.statLabel}>{label}</div>
        <div className={styles.statValue}>{value}</div>
        {hint ? <div className={styles.statHint}>{hint}</div> : null}
      </div>
    </div>
  );
}

/* ---------- Section: a card with its own heading ---------- */
export function Section({title, description, actions, children}: {title: string; description?: string; actions?: ReactNode; children: ReactNode}) {
  return (
    <section className={styles.card}>
      <header className={styles.sectionHead}>
        <div><h2 className={styles.sectionTitle}>{title}</h2>{description ? <p className={styles.sectionText}>{description}</p> : null}</div>
        {actions}
      </header>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

/* ---------- Label / value list ---------- */
export function DetailList({items}: {items: Array<{label: string; value: ReactNode}>}) {
  return (
    <dl className={styles.details}>
      {items.map(item => <div key={item.label} className={styles.detailRow}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
    </dl>
  );
}

/* ---------- Segmented control (tabs, Light/Dark switch) ---------- */
export function SegmentedControl({label, value, onChange, options}: {label: string; value: string; onChange: (value: string) => void; options: Array<{value: string; label: string; icon?: LucideIcon; hideLabel?: boolean}>}) {
  return (
    <div className={styles.segmented} role="radiogroup" aria-label={label}>
      {options.map(({value: optionValue, label: optionLabel, icon: IconComponent, hideLabel}) => (
        <button key={optionValue} type="button" role="radio" aria-checked={value === optionValue} aria-label={hideLabel ? optionLabel : undefined} title={optionLabel}
          className={cx(styles.segment, value === optionValue && styles.segmentOn)} onClick={() => onChange(optionValue)}>
          {IconComponent ? <IconComponent size={16} aria-hidden /> : null}{hideLabel ? null : <span>{optionLabel}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Layout helpers ---------- */
export function StatGrid({children}: {children: ReactNode}) { return <div className={styles.statGrid}>{children}</div>; }
export function TwoColumn({children}: {children: ReactNode}) { return <div className={styles.twoCol}>{children}</div>; }
export function Stack({children}: {children: ReactNode}) { return <div className={styles.stack}>{children}</div>; }

/** One row of a short list: title + optional subtitle on the left, anything (badge, button) on the right. */
export function ListRow({title, subtitle, trailing}: {title: string; subtitle?: string; trailing?: ReactNode}) {
  return (
    <div className={styles.listRow}>
      <div><div className={styles.listTitle}>{title}</div>{subtitle ? <div className={styles.listSub}>{subtitle}</div> : null}</div>
      {trailing}
    </div>
  );
}
