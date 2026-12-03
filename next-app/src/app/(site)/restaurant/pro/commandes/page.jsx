import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Seller Orders — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/pro/commandes" params={await params} />;
}
