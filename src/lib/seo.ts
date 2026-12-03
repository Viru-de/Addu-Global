export interface SeoMetaInput {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  canonicalPath?: string;
  schemaJsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoMeta(input: SeoMetaInput) {
  document.title = input.title;
  upsertMeta('name', 'description', input.description);
  if (input.keywords) {
    upsertMeta('name', 'keywords', input.keywords);
  }
  upsertMeta('property', 'og:title', input.title);
  upsertMeta('property', 'og:description', input.description);
  upsertMeta('name', 'twitter:title', input.title);
  upsertMeta('name', 'twitter:description', input.description);

  const origin = window.location.origin;
  const canonicalHref = input.canonicalPath
    ? input.canonicalPath.startsWith('http')
      ? input.canonicalPath
      : `${origin}${input.canonicalPath.startsWith('/') ? '' : '/'}${input.canonicalPath}`
    : `${origin}${window.location.pathname}`;

  upsertMeta('property', 'og:url', canonicalHref);

  if (input.ogImage) {
    const imgUrl = input.ogImage.startsWith('http')
      ? input.ogImage
      : `${origin}${input.ogImage.startsWith('/') ? '' : '/'}${input.ogImage}`;
    upsertMeta('property', 'og:image', imgUrl);
  }

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalHref);

  const scriptId = 'addu-structured-data';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (input.schemaJsonLd) {
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(input.schemaJsonLd);
  } else if (script) {
    script.remove();
  }
}
