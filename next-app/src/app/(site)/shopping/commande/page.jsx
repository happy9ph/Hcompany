import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Shop Checkout — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/commande" params={await params} />;
}
