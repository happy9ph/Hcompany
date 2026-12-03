import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Service Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/services/:slug" params={await params} />;
}
