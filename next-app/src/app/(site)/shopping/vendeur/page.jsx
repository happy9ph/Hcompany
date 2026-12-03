import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Seller Dashboard — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/vendeur" params={await params} />;
}
