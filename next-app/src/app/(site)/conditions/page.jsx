import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Terms Of Service — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/conditions" params={await params} />;
}
