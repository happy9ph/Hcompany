import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Cart Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/panier" params={await params} />;
}
