import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Partner Apply — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/demande-partenariat" params={await params} />;
}
