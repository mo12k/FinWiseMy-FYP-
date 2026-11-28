"use client";
import {Monitor, Moon, Sun} from "lucide-react";
import {useEffect, useSyncExternalStore} from "react";
import {SegmentedControl} from "@/components/ui";

type Choice = "light" | "system" | "dark";
const KEY = "finwisemy-admin-theme"; // same key as the script in app/layout.tsx

function apply(choice: Choice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // another tab changed the theme
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}
function readChoice(): Choice {
  const saved = localStorage.getItem(KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

/** Light / System / Dark for the WHOLE portal. The choice is remembered in this browser. */
export function ThemeToggle() {
  const choice = useSyncExternalStore(subscribe, readChoice, () => "system" as Choice);

  useEffect(() => {
    apply(choice);
    if (choice !== "system") return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [choice]);

  const pick = (value: string) => {
    if (value === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, value);
    listeners.forEach(listener => listener());
  };

  return (
    <SegmentedControl label="Colour theme" value={choice} onChange={pick} options={[
      {value: "light", label: "Light", icon: Sun, hideLabel: true},
      {value: "system", label: "Match my device", icon: Monitor, hideLabel: true},
      {value: "dark", label: "Dark", icon: Moon, hideLabel: true},
    ]} />
  );
}
