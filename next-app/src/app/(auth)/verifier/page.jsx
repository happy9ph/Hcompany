import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Verify Otp — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/verifier" params={await params} />;
}
