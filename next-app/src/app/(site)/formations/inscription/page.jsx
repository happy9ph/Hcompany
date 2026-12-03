import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "In Person Registration — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/inscription" params={await params} />;
}
