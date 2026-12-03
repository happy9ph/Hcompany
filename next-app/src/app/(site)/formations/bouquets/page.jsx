import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Plans Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/bouquets" params={await params} />;
}
