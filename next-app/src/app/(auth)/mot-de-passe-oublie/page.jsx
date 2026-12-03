import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Forgot Password — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/mot-de-passe-oublie" params={await params} />;
}
