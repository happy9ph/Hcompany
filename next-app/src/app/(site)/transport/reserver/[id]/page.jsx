import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Transport Book — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/reserver/:id" params={await params} />;
}
