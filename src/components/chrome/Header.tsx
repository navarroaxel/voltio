"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/notes", label: "Apuntes" },
  { href: "/simulators", label: "Simuladores" },
  { href: "/labs", label: "Labs" },
  { href: "/exams", label: "Exámenes" },
];

export function Header() {
  const pathname = usePathname();
  return (
    <header className="border-b border-neutral-200 px-4 py-3 sm:px-6 dark:border-neutral-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-blue-600">
            Voltio
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Electrotecnia II · UTN FRBA
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex flex-wrap items-center gap-1">
            {LINKS.map((l) => {
              const active = pathname?.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                      : "rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  }
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
