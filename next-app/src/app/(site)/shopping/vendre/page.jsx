import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Seller Start — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/vendre" params={await params} />;
}
