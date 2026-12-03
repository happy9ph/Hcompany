import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Transport Search — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/recherche" params={await params} />;
}
