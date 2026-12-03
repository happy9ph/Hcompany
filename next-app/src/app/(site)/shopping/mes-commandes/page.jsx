import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Orders — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/mes-commandes" params={await params} />;
}
