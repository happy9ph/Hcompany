import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Dishes — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/plats" params={await params} />;
}
