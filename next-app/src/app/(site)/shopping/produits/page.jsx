import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Shop Catalog — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/produits" params={await params} />;
}
