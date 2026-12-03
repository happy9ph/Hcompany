import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Lodge Book — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/reserver/:slug" params={await params} />;
}
