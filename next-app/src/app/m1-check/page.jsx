import CompatCheck from "@/components/CompatCheck.jsx";
export const metadata = { title: "Contrôles M1", robots: { index: false, follow: false } };
export default function Page() {
  return (<main className="mx-auto max-w-content px-4 py-10"><h1 className="font-display text-3xl mb-6">Contrôles techniques M1</h1><CompatCheck /></main>);
}
