import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Learning Course — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/:id" params={await params} />;
}
