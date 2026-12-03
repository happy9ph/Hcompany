import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Invoices — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/app/factures" params={await params} />;
}
