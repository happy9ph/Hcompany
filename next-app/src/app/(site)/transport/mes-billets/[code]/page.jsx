import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Ticket Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/mes-billets/:code" params={await params} />;
}
