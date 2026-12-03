import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Track Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/suivi" params={await params} />;
}
