import { redirect } from "next/navigation";
import { defaultLocale } from "@/lib/i18n/locales";

/** The bare domain has no content of its own — send visitors to English. */
export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
