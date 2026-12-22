import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

interface SeoHeadProps {
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | null;
}

const CANONICAL_PRODUCTION_ORIGIN = 'https://etc-et.com';

export function SeoHead({ title, description, ogType = 'website', jsonLd = null }: SeoHeadProps) {
  const { locale, routePath } = useApp();

  useEffect(() => {
    const brand = locale === 'ar' ? 'المصرية للاستشارات الضريبية (ETC)' : 'Egyptian Tax for Consultation (ETC)';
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

    const configuredSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim();
    const canonicalOrigin =
      configuredSiteUrl && /^https?:\/\//i.test(configuredSiteUrl)
        ? configuredSiteUrl.replace(/\/+$/, '')
        : CANONICAL_PRODUCTION_ORIGIN;

    const cleanSuffix = routePath === '/' ? '' : routePath;
    const enUrl = `${canonicalOrigin}/en${cleanSuffix}`;
    const arUrl = `${canonicalOrigin}/ar${cleanSuffix}`;
    const canonicalUrl = locale === 'ar' ? arUrl : enUrl;
    const ogImageUrl = `${canonicalOrigin}/og-image.jpg`;

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:type"]', 'content', ogType);
    setMeta('meta[property="og:site_name"]', 'content', brand);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:locale"]', 'content', locale === 'ar' ? 'ar_EG' : 'en_US');
    setMeta('meta[property="og:locale:alternate"]', 'content', locale === 'ar' ? 'en_US' : 'ar_EG');
    setMeta('meta[property="og:image"]', 'content', ogImageUrl);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', ogImageUrl);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const hreflangs = [
      { lang: 'en', href: enUrl },
      { lang: 'ar', href: arUrl },
      { lang: 'x-default', href: enUrl },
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
  }, [title, description, ogType, jsonLd, locale, routePath]);

  return null;
}
