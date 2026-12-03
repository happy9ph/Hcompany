import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Host App — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/hote" params={await params} />;
}
