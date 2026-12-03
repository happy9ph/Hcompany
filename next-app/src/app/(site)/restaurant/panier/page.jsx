import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Cart — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/panier" params={await params} />;
}
