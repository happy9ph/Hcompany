import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Settings — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/settings" params={await params} />;
}
