import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

interface SeoHeadProps {
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | null;
}

export function SeoHead({ title, description, ogType = 'website', jsonLd = null }: SeoHeadProps) {
  const { locale, path } = useApp();

  useEffect(() => {
    const brand = 'ETC';
    const fullTitle = /\bETC\b/.test(title) ? title : `${title} | ${brand}`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          const match = selector.match(/property="([^"]+)"/);
          if (match) el.setAttribute('property', match[1]);
        } else {
          const match = selector.match(/name="([^"]+)"/);
          if (match) el.setAttribute('name', match[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:type"]', 'content', ogType);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[property="og:locale"]', 'content', locale === 'ar' ? 'ar_EG' : 'en_US');
    setMeta('meta[property="og:locale:alternate"]', 'content', locale === 'ar' ? 'en_US' : 'ar_EG');

    const configuredSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim();
    const canonicalOrigin =
      configuredSiteUrl && /^https?:\/\//i.test(configuredSiteUrl)
        ? configuredSiteUrl.replace(/\/+$/, '')
        : window.location.origin;
    const canonicalUrl = `${canonicalOrigin}${path}`;

    setMeta('meta[property="og:url"]', 'content', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    // Bilingual hreflang alternate tags
    const hreflangs = [
      { lang: 'en', href: canonicalUrl },
      { lang: 'ar', href: canonicalUrl },
      { lang: 'x-default', href: canonicalUrl },
    ];
    for (const item of hreflangs) {
      let link = document.querySelector(
        `link[rel="alternate"][hreflang="${item.lang}"]`
      ) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = item.lang;
        document.head.appendChild(link);
      }
      link.href = item.href;
    }

    // Optional structured data (JSON-LD) for Articles
    const scriptId = 'etc-dynamic-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (jsonLd) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, ogType, jsonLd, locale, path]);

  return null;
}

