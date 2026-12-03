import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "App Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/app" params={await params} />;
}
