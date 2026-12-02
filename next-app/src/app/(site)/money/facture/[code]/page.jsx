import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Invoice Pay — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/money/facture/:code" params={await params} />;
}
