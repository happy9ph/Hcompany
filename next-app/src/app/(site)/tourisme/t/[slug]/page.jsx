import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Tour Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/tourisme/t/:slug" params={await params} />;
}
