import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/infos" params={await params} />;
}
