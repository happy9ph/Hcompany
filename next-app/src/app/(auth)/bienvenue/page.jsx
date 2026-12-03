import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Onboarding — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/bienvenue" params={await params} />;
}
