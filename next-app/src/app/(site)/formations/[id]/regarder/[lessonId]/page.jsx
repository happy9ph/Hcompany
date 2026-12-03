import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Course Player — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/:id/regarder/:lessonId" params={await params} />;
}
