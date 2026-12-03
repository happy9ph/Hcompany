import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Product Editor — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/vendeur/produit/:id" params={await params} />;
}
