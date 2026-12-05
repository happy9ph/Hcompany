import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "New Password — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/nouveau-mot-de-passe" params={await params} />;
}
