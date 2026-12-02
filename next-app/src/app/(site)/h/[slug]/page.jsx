import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "HService Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/h/:slug" params={await params} />;
}
