import {OriginalWorkspace} from "@/features/connected/workspace";
import { ContactScreen } from "@/features/introduction/screens/ContactScreen";
import { ContactSubmittedScreen } from "@/features/introduction/screens/ContactSubmittedScreen";
export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <OriginalWorkspace portal={null}>{state === "submitted" ? <ContactSubmittedScreen /> : <ContactScreen />}</OriginalWorkspace>;
}

