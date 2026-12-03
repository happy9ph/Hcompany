import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Product Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/produit/:id" params={await params} />;
}
