import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Agency Desk — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/shopping/agence" params={await params} />;
}
