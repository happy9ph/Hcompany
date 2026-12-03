import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Cargo Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/colis" params={await params} />;
}
