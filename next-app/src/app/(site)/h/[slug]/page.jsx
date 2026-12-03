import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "HService Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/h/:slug" params={await params} />;
}
