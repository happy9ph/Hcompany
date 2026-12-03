import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Terms Of Service — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/conditions" params={await params} />;
}
