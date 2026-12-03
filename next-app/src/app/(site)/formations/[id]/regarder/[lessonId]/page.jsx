import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Course Player — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/:id/regarder/:lessonId" params={await params} />;
}
