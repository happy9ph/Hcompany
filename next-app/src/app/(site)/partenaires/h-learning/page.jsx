import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Learning Hub — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/partenaires/h-learning" params={await params} />;
}
