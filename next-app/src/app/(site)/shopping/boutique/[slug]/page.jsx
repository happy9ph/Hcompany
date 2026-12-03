import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Shop Store — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/boutique/:slug" params={await params} />;
}
