import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Verify Otp — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/verifier" params={await params} />;
}
