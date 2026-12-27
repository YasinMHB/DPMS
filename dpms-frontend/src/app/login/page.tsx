import { redirect } from "next/navigation";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ portal?: string }>;
}) {
  const { portal } = await searchParams;
  redirect(
    portal === "admin"
      ? "/admin/login"
      : portal === "organization" || portal === "organizations"
        ? "/organizations/login"
        : "/citizens/login",
  );
}
