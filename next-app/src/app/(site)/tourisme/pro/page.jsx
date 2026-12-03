import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Tour Pro — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/tourisme/pro" params={await params} />;
}
