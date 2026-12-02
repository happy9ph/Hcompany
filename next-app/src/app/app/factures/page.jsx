import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Invoices — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app/factures" params={await params} />;
}
