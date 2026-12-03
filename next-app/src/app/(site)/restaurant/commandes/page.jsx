import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto My Orders — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/commandes" params={await params} />;
}
