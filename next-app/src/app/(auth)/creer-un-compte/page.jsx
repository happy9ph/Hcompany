import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Register — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/creer-un-compte" params={await params} />;
}
