import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "In Person Registration — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/inscription" params={await params} />;
}
