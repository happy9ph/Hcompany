import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Interpretation Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/interpretation" params={await params} />;
}
