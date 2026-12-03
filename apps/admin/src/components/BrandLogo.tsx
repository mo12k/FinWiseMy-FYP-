import Image from "next/image";
import styles from "./brand-logo.module.css";

/** Transparent artwork; the optional overlay adapts only the lettering on dark surfaces. */
export function BrandLogo({variant = "full", compact = false, decorative = false}: {
  variant?: "full" | "mark";
  compact?: boolean;
  decorative?: boolean;
}) {
  return (
    <span className={`${styles.frame} ${styles[variant]} ${compact ? styles.compact : ""}`} aria-hidden={decorative || undefined}>
      <Image
        className={styles.artwork}
        src="/brand/FinWiseMY_Wallet_Logo.png"
        alt={decorative ? "" : "FinWiseMY"}
        width={1254}
        height={1254}
        sizes={variant === "mark" ? "76px" : compact ? "176px" : "220px"}
      />
      {variant === "full" ? <Image
        className={`${styles.artwork} ${styles.wordmark}`}
        src="/brand/FinWiseMY_Wallet_Logo.png"
        alt=""
        aria-hidden
        width={1254}
        height={1254}
        sizes={compact ? "176px" : "220px"}
      /> : null}
    </span>
  );
}
