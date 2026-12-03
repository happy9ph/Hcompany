import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant" params={await params} />;
}
