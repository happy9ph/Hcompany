import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Seller Reviews — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/pro/avis" params={await params} />;
}
