import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "OAuth Callback — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/oauth-callback" params={await params} />;
}
