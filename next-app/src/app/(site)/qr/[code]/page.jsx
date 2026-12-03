import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Qr Scan — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/qr/:code" params={await params} />;
}
