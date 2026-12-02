import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Partner Apply — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/demande-partenariat" params={await params} />;
}
