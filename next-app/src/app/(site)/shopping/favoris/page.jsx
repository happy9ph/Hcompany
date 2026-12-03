import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Favorites Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/favoris" params={await params} />;
}
