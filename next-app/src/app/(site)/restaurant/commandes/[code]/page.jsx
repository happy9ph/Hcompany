import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Order Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/commandes/:code" params={await params} />;
}
