import { notFound } from "next/navigation";
import { NewsArticleScreen } from "@/features/introduction/screens/NewsArticleScreen";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "preparing-your-organization-for-registration") notFound();
  return <NewsArticleScreen />;
}
