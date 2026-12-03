import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Partner Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/partenaires/:slug" params={await params} />;
}
