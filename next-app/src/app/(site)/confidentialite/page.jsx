import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Privacy Policy — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/confidentialite" params={await params} />;
}
