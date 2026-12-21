import type { ReactNode } from "react";
import { Link } from "wouter";
import { useLocale } from "@/hooks/use-locale";

/**
 * Guides are published in English only, at /en/blog/:slug. In the Malay and
 * Indonesian sections a router <Link> would point at /ms/blog/:slug, a URL
 * that has no page of its own (Google reported those as excluded), so those
 * sections link straight to the English article instead.
 */
export function BlogArticleLink({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  const { locale } = useLocale();
  if (locale === "en") {
    return <Link href={`/blog/${slug}`} className={className}>{children}</Link>;
  }
  return <a href={`/en/blog/${slug}`} hrefLang="en" className={className}>{children}</a>;
}
