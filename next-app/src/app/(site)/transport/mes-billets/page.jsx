import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Tickets — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/mes-billets" params={await params} />;
}
