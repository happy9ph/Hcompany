import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Ustudy Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/partenaires/u-study" params={await params} />;
}
