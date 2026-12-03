import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Property Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/s/:slug" params={await params} />;
}
