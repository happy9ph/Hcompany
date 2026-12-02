import Link from "next/link";
// Coque des écrans de connexion / inscription : sobre, centrée, sans navigation de modules.
export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <Link href="/app" className="font-display text-2xl text-ink mb-6">H-Company</Link>
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6">{children}</div>
    </div>
  );
}
