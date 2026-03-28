import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const locale = await getLocale();
  redirect(`/${locale}/auth/login`);
}