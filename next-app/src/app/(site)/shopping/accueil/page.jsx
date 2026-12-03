import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Shop Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/accueil" params={await params} />;
}
