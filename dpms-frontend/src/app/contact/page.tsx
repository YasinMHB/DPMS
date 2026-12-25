import { ContactScreen } from "@/features/introduction/screens/ContactScreen";
import { ContactSubmittedScreen } from "@/features/introduction/screens/ContactSubmittedScreen";
export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return state === "submitted" ? <ContactSubmittedScreen /> : <ContactScreen />;
}
