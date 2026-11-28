"use client";
import {BarChart3, FileCheck2, LayoutDashboard, LogOut, LucideIcon, SlidersHorizontal, Users, Wallet} from "lucide-react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {PropsWithChildren, useState} from "react";
import {Button} from "@/components/ui";
import {useAdminAuthController} from "@/controllers/AdminPortalUIController";
import {AdminDemoStore} from "./AdminDemoStore";
import {ThemeToggle} from "./ThemeToggle";
import styles from "./shell.module.css";

const links: Array<{href: string; label: string; icon: LucideIcon}> = [
  {href: "/admin", label: "Overview", icon: LayoutDashboard},
  {href: "/admin/users", label: "User Accounts", icon: Users},
  {href: "/admin/merchant-applications", label: "Merchant Applications", icon: FileCheck2},
  {href: "/admin/guidance-rules", label: "Guidance Rules", icon: SlidersHorizontal},
  {href: "/admin/reports", label: "System Report", icon: BarChart3},
];

/** AdminPortalUI frame: left sidebar navigation + top bar with theme switch, the administrator's name and Log Out (UC-19: no confirmation). */
export function AdminShell({children}: PropsWithChildren) {
  const pathname = usePathname();
  const auth = useAdminAuthController();
  const [leaving, setLeaving] = useState(false);
  const initials = auth.administratorName.split(" ").map(part => part[0]).join("").slice(0, 2);
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  const current = links.find(link => isActive(link.href))?.label ?? "Overview";

  return (
    <AdminDemoStore>
      <div className={styles.shell}>
        <aside className={styles.sidebar} aria-label="Main navigation">
          <div className={styles.brand}>
            <span className={styles.brandMark}><Wallet size={20} aria-hidden /></span>
            <span className={styles.brandText}>FinWiseMY<span className={styles.brandSub}>Administrator portal</span></span>
          </div>
          <span className={styles.navLabel}>Manage</span>
          <nav>
            {links.map(({href, label, icon: IconComponent}) => {
              const active = isActive(href);
              return (
                <Link key={href} href={href} className={`${styles.navLink} ${active ? styles.active : ""}`} aria-current={active ? "page" : undefined} title={label}>
                  <IconComponent size={18} aria-hidden /><span className={styles.navText}>{label}</span>
                </Link>
              );
            })}
          </nav>
          <p className={styles.sidebarNote}>Prototype with placeholder data. Nothing here is saved when you reload.</p>
        </aside>
        <div className={styles.main}>
          <header className={styles.topbar}>
            <span className={styles.crumb}>{current}</span>
            <div className={styles.topbarRight}>
              <ThemeToggle />
              <div className={styles.admin}>
                <span className={styles.avatar} aria-hidden>{initials}</span>
                <div className={styles.adminText}><div className={styles.adminName}>{auth.administratorName}</div><div className={styles.adminRole}>Administrator</div></div>
              </div>
              <Button variant="secondary" small icon={LogOut} loading={leaving} onClick={async () => { setLeaving(true); await auth.logOut(); }}>Log Out</Button>
            </div>
          </header>
          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </AdminDemoStore>
  );
}
