"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children, exact = false }) {
  const path = usePathname();
  const on = exact ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link href={href} aria-current={on ? "page" : undefined}
      className={"rounded-full px-3 py-1.5 text-sm transition-colors " + (on ? "bg-latte-soft text-coffee-dark font-medium" : "text-ink-soft hover:text-ink")}>
      {children}
    </Link>
  );
}
