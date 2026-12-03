import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Resto Search — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/recherche" params={await params} />;
}
