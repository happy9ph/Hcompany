import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Qr Login — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/connexion-qr" params={await params} />;
}
