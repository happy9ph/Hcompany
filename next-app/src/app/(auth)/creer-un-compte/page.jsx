import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Register — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/creer-un-compte" params={await params} />;
}
