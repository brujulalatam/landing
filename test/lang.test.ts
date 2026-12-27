import { describe, expect, test } from 'vitest';
import { langStaticPaths, localePath, normaliseLang, splitLocale } from '@/i18n/lang';
import { cookieDomain, langCookie } from '@/lib/lang-cookie';

describe('localePath', () => {
  test('Spanish lives at the root and English under /en, with the same slugs', () => {
    expect(localePath('es', '/')).toBe('/');
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('es', '/faq')).toBe('/faq');
    expect(localePath('en', '/faq')).toBe('/en/faq');
  });

  test('keeps the query and the fragment', () => {
    expect(localePath('en', '/#how-it-works')).toBe('/en#how-it-works');
    expect(localePath('es', '/#how-it-works')).toBe('/#how-it-works');
    expect(localePath('en', '/get-started?x=1#y')).toBe('/en/get-started?x=1#y');
  });

  test('only takes root-relative paths', () => {
    expect(() => localePath('en', 'faq')).toThrow();
  });
});

describe('splitLocale and normaliseLang', () => {
  test('reads the language back from a pathname', () => {
    expect(splitLocale('/en')).toEqual({ lang: 'en', path: '/' });
    expect(splitLocale('/en/offer-your-agent')).toEqual({ lang: 'en', path: '/offer-your-agent' });
    expect(splitLocale('/offer-your-agent')).toEqual({ lang: 'es', path: '/offer-your-agent' });
    expect(splitLocale('/english')).toEqual({ lang: 'es', path: '/english' });
  });

  test('anything unknown is Spanish', () => {
    expect(normaliseLang('en')).toBe('en');
    expect(normaliseLang('pt')).toBe('es');
    expect(normaliseLang(undefined)).toBe('es');
  });

  test('every page is built once per language', () => {
    expect(langStaticPaths()).toEqual([
      { params: { lang: undefined }, props: { lang: 'es' } },
      { params: { lang: 'en' }, props: { lang: 'en' } },
    ]);
  });
});

describe('lang cookie', () => {
  test('is shared with the dashboard when served from the site domain', () => {
    expect(cookieDomain('agentbrujula.com', 'agentbrujula.com')).toBe('agentbrujula.com');
    expect(cookieDomain('www.agentbrujula.com', 'agentbrujula.com')).toBe('agentbrujula.com');
    expect(langCookie('en', 'agentbrujula.com', 'agentbrujula.com')).toBe(
      'lang=en; path=/; max-age=31536000; SameSite=Lax; domain=agentbrujula.com',
    );
  });

  test('stays host-only anywhere else', () => {
    expect(cookieDomain('localhost', 'localhost')).toBeNull();
    expect(cookieDomain('127.0.0.1', '127.0.0.1')).toBeNull();
    expect(cookieDomain('preview.example.test', 'agentbrujula.com')).toBeNull();
    expect(cookieDomain('evilagentbrujula.com', 'agentbrujula.com')).toBeNull();
    expect(langCookie('es', 'localhost', 'localhost')).toBe('lang=es; path=/; max-age=31536000; SameSite=Lax');
  });
});
