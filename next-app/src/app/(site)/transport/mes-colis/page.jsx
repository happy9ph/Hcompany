import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Cargo — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/mes-colis" params={await params} />;
}
