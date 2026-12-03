import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Pro — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/pro" params={await params} />;
}
