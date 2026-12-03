import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Lodge Favorites — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/favoris" params={await params} />;
}
