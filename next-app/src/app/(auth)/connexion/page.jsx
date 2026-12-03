import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Sign In — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/connexion" params={await params} />;
}
