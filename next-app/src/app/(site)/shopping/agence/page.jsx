import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Agency Desk — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/agence" params={await params} />;
}
