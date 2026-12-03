import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "OAuth Callback — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/oauth-callback" params={await params} />;
}
