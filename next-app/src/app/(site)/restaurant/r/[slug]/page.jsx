import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/r/:slug" params={await params} />;
}
