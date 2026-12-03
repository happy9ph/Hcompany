import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Cargo Book — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/colis/:id" params={await params} />;
}
