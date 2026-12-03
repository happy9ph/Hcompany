import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Admin Dashboard — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/admin" params={await params} />;
}
