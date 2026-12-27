import {demoEnabled} from "@/lib/portal-mode";
import {OriginalWorkspace} from "@/features/connected/workspace";
import { notFound } from "next/navigation";
import { NewsArticleScreen } from "@/features/introduction/screens/NewsArticleScreen";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (demoEnabled() && slug !== "preparing-your-organization-for-registration") notFound();
  return <OriginalWorkspace portal={null}><NewsArticleScreen /></OriginalWorkspace>;
}

