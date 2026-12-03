import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Subscription — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/mon-bouquet" params={await params} />;
}
