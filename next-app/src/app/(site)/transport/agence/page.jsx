import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Operator App — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/agence" params={await params} />;
}
