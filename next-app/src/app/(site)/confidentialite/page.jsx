import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Privacy Policy — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/confidentialite" params={await params} />;
}
