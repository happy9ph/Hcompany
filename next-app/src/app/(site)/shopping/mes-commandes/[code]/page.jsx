import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Order Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/mes-commandes/:code" params={await params} />;
}
