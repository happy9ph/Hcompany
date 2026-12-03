import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Qr Scan — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/qr/:code" params={await params} />;
}
