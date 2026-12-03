import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Lodge Search — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/recherche" params={await params} />;
}
