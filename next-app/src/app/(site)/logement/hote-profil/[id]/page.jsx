import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Host Public — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/hote-profil/:id" params={await params} />;
}
