import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { DEFAULT_SITE_SETTINGS } from '../data/companyProfile';
import { INITIAL_SERVICES } from '../data/serviceCatalog';
import { getUiCopy } from '../data/i18n';
import { auth, STANDALONE_MODE, testFirestoreConnection } from '../firebase/config';
import {
  fetchPublishedArticles,
  fetchPublishedServiceOverrides,
  fetchPublishedSiteContentBlocks,
  fetchSiteSettings,
} from '../firebase/repository';
import type {
  ArticleRecord,
  Locale,
  OwnerSession,
  ServiceItem,
  SiteContentBlock,
  SiteContentKey,
  SiteSettings,
  StaffRole,
} from '../types/domain';
import { canEditContent, mergeServiceOverrides } from '../utils/catalogHelpers';
import { getAdminBearerHeader, setActiveOwnerBearerToken } from '../utils/emailClient';

export interface SiteContentMutationPayload {
  action: 'save_draft' | 'publish' | 'restore' | 'discard_draft';
  valueEn?: string;
  valueAr?: string;
  imageUrl?: string;
  enabled?: boolean;
  versionId?: string;
}

interface AppContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: ReturnType<typeof getUiCopy>;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  path: string;
  routePath: string;
  localizeHref: (to: string, targetLocale?: Locale) => string;
  searchParams: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  services: ServiceItem[];
  refreshPublishedServices: () => Promise<void>;
  applyServiceOverrideLocal: (service: ServiceItem) => void;
  siteSettings: SiteSettings;
  setSiteSettingsState: (settings: SiteSettings) => void;
  // Published Knowledge Center articles (strictly status === 'published')
  publishedArticles: ArticleRecord[];
  refreshPublicContent: () => Promise<void>;
  // Editable site content blocks (public published, or full drafts when admin is authenticated)
  cmsContent: Record<string, SiteContentBlock>;
  refreshAdminCmsContent: () => Promise<void>;
  mutateCmsContent: (key: SiteContentKey, payload: SiteContentMutationPayload) => Promise<SiteContentBlock>;
  // Auth & unified hidden administration mode (owner token kept strictly in memory)
  user: User | null;
  authReady: boolean;
  staffRole: StaffRole | null;
  ownerSession: OwnerSession | null;
  isAuthenticatedAdmin: boolean;
  activeAdminRole: StaffRole | null;
  loginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  adminMode: boolean;
  setAdminMode: (open: boolean) => void;
  editWebsiteMode: boolean;
  setEditWebsiteMode: (enabled: boolean) => void;
  previewDraftMode: boolean;
  setPreviewDraftMode: (enabled: boolean) => void;
  applyOwnerSession: (session: OwnerSession) => void;
  logout: () => Promise<void>;
  firebaseConnected: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const LEGACY_LOCALE_STORAGE_KEY = 'etc_locale';

function extractLocaleFromPath(pathname: string): { locale: Locale | null; stripped: string } {
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    return { locale: 'ar', stripped: pathname.slice(3) || '/' };
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return { locale: 'en', stripped: pathname.slice(3) || '/' };
  }
  return { locale: null, stripped: pathname || '/' };
}

function buildLocalizedPath(to: string, loc: Locale): string {
  const safeTo = to.startsWith('/') ? to : `/${to}`;
  const [pathnameAndSearch, hash] = safeTo.split('#');
  const [rawPathname, rawSearch] = pathnameAndSearch.split('?');
  const searchPart = rawSearch ? `?${rawSearch}` : '';
  const hashPart = hash ? `#${hash}` : '';
  const { stripped } = extractLocaleFromPath(rawPathname || '/');
  const clean = stripped === '/' ? '' : stripped.replace(/\/+$/, '');
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return `${clean}${searchPart}${hashPart}`;
  }
  return `/${loc}${clean}${searchPart}${hashPart}`;
}

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const fromPath = extractLocaleFromPath(window.location.pathname).locale;
  // Honor explicit /ar URL for direct links & SEO; every new unprefixed visit always starts in English.
  // Never read navigator.language, location, cookies, or localStorage.
  return fromPath === 'ar' ? 'ar' : 'en';
}

function mergeArticlesBySlug(primary: ArticleRecord[], secondary: ArticleRecord[]): ArticleRecord[] {
  const map = new Map<string, ArticleRecord>();
  for (const item of [...secondary, ...primary]) {
    if (item.status !== 'published') continue;
    const key = (item.slug || item.id || '').toLowerCase();
    if (!key) continue;
    const existing = map.get(key);
    if (!existing || (item.updatedAt || '') >= (existing.updatedAt || '')) {
      map.set(key, item);
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    (b.publishedAt || b.updatedAt || '').localeCompare(a.publishedAt || a.updatedAt || '')
  );
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  const [locationState, setLocationState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
  }));
  const [searchOpen, setSearchOpen] = useState(false);
  const [serviceOverrides, setServiceOverrides] = useState<ServiceItem[]>([]);
  const [siteSettings, setSiteSettingsState] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [publishedArticles, setPublishedArticles] = useState<ArticleRecord[]>([]);
  const [cmsContent, setCmsContent] = useState<Record<string, SiteContentBlock>>({});
  const [user, setUser] = useState<User | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [ownerSessionChecked, setOwnerSessionChecked] = useState(false);
  const authReady = firebaseAuthReady && ownerSessionChecked;
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  // Kept strictly in React memory — never stored in localStorage/sessionStorage
  const [ownerSession, setOwnerSession] = useState<OwnerSession | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [editWebsiteMode, setEditWebsiteMode] = useState(false);
  const [previewDraftMode, setPreviewDraftMode] = useState(false);
  const [firebaseConnected, setFirebaseConnected] = useState(true);

  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';
  const t = useMemo(() => getUiCopy(locale), [locale]);
  const isAuthenticatedAdmin = Boolean(ownerSession && ownerSession.accountRole === 'WEBSITE_OWNER');
  const activeAdminRole: StaffRole | null = isAuthenticatedAdmin ? 'owner' : null;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    // Remove any legacy persisted language choice so future sessions always reset to English
    try {
      window.localStorage.removeItem(LEGACY_LOCALE_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
  }, [locale, dir]);

  useEffect(() => {
    const onPopState = () => {
      const { locale: pathLoc } = extractLocaleFromPath(window.location.pathname);
      if (pathLoc) setLocaleState(pathLoc);
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPublicContent = useCallback(async () => {
    try {
      const [
        fsSettings,
        apiSettingsRes,
        fsServices,
        apiServicesRes,
        fsArticles,
        apiArticlesRes,
        fsContent,
        apiContentRes,
      ] = await Promise.allSettled([
        STANDALONE_MODE ? Promise.resolve(null) : fetchSiteSettings(),
        fetch('/api/public/site-settings').then((r) => (r.ok ? r.json() : null)),
        STANDALONE_MODE ? Promise.resolve([]) : fetchPublishedServiceOverrides(),
        fetch('/api/public/services').then((r) => (r.ok ? r.json() : null)),
        STANDALONE_MODE ? Promise.resolve([]) : fetchPublishedArticles(),
        fetch('/api/public/articles').then((r) => (r.ok ? r.json() : null)),
        STANDALONE_MODE ? Promise.resolve({}) : fetchPublishedSiteContentBlocks(),
        fetch('/api/public/site-content').then((r) => (r.ok ? r.json() : null)),
      ]);

      // Site settings: merge default -> Firestore -> server durable store (most recent wins)
      const sFs = fsSettings.status === 'fulfilled' ? fsSettings.value : null;
      const sApi =
        apiSettingsRes.status === 'fulfilled' && apiSettingsRes.value?.settings
          ? (apiSettingsRes.value.settings as SiteSettings)
          : null;
      const mergeSettings = (incoming: SiteSettings): SiteSettings => ({
        ...DEFAULT_SITE_SETTINGS,
        ...incoming,
        officeAddressEn: incoming.officeAddressEn?.trim() || DEFAULT_SITE_SETTINGS.officeAddressEn,
        officeAddressAr: incoming.officeAddressAr?.trim() || DEFAULT_SITE_SETTINGS.officeAddressAr,
      });
      if (sFs && sApi) {
        const winner = (sApi.updatedAt || '') >= (sFs.updatedAt || '') ? sApi : sFs;
        setSiteSettingsState(mergeSettings(winner));
      } else if (sApi) {
        setSiteSettingsState(mergeSettings(sApi));
      } else if (sFs) {
        setSiteSettingsState(mergeSettings(sFs));
      }

      // Service overrides
      const srvFs = fsServices.status === 'fulfilled' ? fsServices.value : [];
      const srvApi =
        apiServicesRes.status === 'fulfilled' && Array.isArray(apiServicesRes.value?.services)
          ? (apiServicesRes.value.services as ServiceItem[])
          : [];
      const srvMap = new Map<string, ServiceItem>();
      [...srvFs, ...srvApi].forEach((s) => srvMap.set(s.id, s));
      if (srvMap.size > 0) setServiceOverrides(Array.from(srvMap.values()));

      // Published articles
      const artFs = fsArticles.status === 'fulfilled' ? fsArticles.value : [];
      const artApi =
        apiArticlesRes.status === 'fulfilled' && Array.isArray(apiArticlesRes.value?.articles)
          ? (apiArticlesRes.value.articles as ArticleRecord[])
          : [];
      setPublishedArticles(mergeArticlesBySlug(artApi, artFs));

      // Published site content blocks
      const cFs = fsContent.status === 'fulfilled' ? fsContent.value : {};
      const cApi =
        apiContentRes.status === 'fulfilled' && apiContentRes.value?.content
          ? (apiContentRes.value.content as Record<string, SiteContentBlock>)
          : {};
      const mergedBlocks: Record<string, SiteContentBlock> = { ...cFs };
      for (const [k, block] of Object.entries(cApi)) {
        const prev = mergedBlocks[k];
        if (!prev || (block.updatedAt || '') >= (prev.updatedAt || '')) {
          mergedBlocks[k] = block;
        }
      }
      setCmsContent(mergedBlocks);
    } catch {
      // Keep current state safely on transient network error
    }
  }, []);

  const refreshAdminCmsContent = useCallback(async () => {
    try {
      const headers = await getAdminBearerHeader();
      const res = await fetch('/api/admin/site-content', {
        headers,
        credentials: 'same-origin',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.content && typeof data.content === 'object') {
        setCmsContent((prev) => ({ ...prev, ...data.content }));
      }
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    let active = true;
    testFirestoreConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });
    void refreshPublicContent();
    return () => {
      active = false;
    };
  }, [refreshPublicContent]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.authenticated || data?.accountRole !== 'WEBSITE_OWNER') return;
        setOwnerSession((prev) =>
          prev
            ? prev
            : {
                token: '',
                username: String(data.username || ''),
                displayName: String(data.displayName || ''),
                role: 'owner',
                accountRole: 'WEBSITE_OWNER',
                authProvider: 'owner_password',
                mfaEnabled: Boolean(data.mfaEnabled),
                expiresAt:
                  typeof data.expiresAt === 'string'
                    ? data.expiresAt
                    : new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
              }
        );
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setOwnerSessionChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (STANDALONE_MODE) {
      setUser(null);
      setStaffRole(null);
      setFirebaseAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      // Strict owner-only mode: client Firebase/Google auth never grants admin access
      setUser(nextUser);
      setStaffRole(null);
      setFirebaseAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setActiveOwnerBearerToken(ownerSession?.token || null);
    if (activeAdminRole && canEditContent(activeAdminRole)) {
      void refreshAdminCmsContent();
    } else {
      setEditWebsiteMode(false);
      setPreviewDraftMode(false);
    }
  }, [ownerSession, activeAdminRole, refreshAdminCmsContent]);

  const routePath = useMemo(
    () => extractLocaleFromPath(locationState.pathname).stripped,
    [locationState.pathname]
  );

  const localizeHref = useCallback(
    (to: string, targetLocale?: Locale) => buildLocalizedPath(to, targetLocale ?? locale),
    [locale]
  );

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    if (typeof window === 'undefined') return;
    const current = window.location.pathname + window.location.search;
    const next = buildLocalizedPath(current, loc);
    if (next !== current) {
      window.history.replaceState({}, '', next);
      const url = new URL(next, window.location.origin);
      setLocationState({ pathname: url.pathname, search: url.search });
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const nextLoc: Locale = prev === 'en' ? 'ar' : 'en';
      if (typeof window !== 'undefined') {
        const current = window.location.pathname + window.location.search;
        const next = buildLocalizedPath(current, nextLoc);
        if (next !== current) {
          window.history.replaceState({}, '', next);
          const url = new URL(next, window.location.origin);
          setLocationState({ pathname: url.pathname, search: url.search });
        }
      }
      return nextLoc;
    });
  }, []);

  const navigate = useCallback(
    (to: string, opts?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const url = new URL(to, window.location.origin);
      const extracted = extractLocaleFromPath(url.pathname);
      const nextLoc = extracted.locale ?? locale;
      if (extracted.locale && extracted.locale !== locale) {
        setLocaleState(extracted.locale);
      }
      const next = buildLocalizedPath(`${url.pathname}${url.search}`, nextLoc);
      if (opts?.replace) {
        window.history.replaceState({}, '', next);
      } else {
        window.history.pushState({}, '', next);
      }
      const resolved = new URL(next, window.location.origin);
      setLocationState({ pathname: resolved.pathname, search: resolved.search });
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [locale]
  );

  const refreshPublishedServices = useCallback(async () => {
    await refreshPublicContent();
  }, [refreshPublicContent]);

  const applyServiceOverrideLocal = useCallback((updated: ServiceItem) => {
    setServiceOverrides((prev) => {
      const idx = prev.findIndex((p) => p.id === updated.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });
  }, []);

  const mutateCmsContent = useCallback(
    async (key: SiteContentKey, payload: SiteContentMutationPayload): Promise<SiteContentBlock> => {
      const headers = await getAdminBearerHeader();
      const res = await fetch(`/api/admin/site-content/${encodeURIComponent(key)}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Failed to update section (${res.status})`);
      }
      const savedBlock = data.block as SiteContentBlock;
      if (data.content && typeof data.content === 'object') {
        setCmsContent((prev) => ({ ...prev, ...data.content }));
      } else {
        setCmsContent((prev) => ({ ...prev, [key]: savedBlock }));
      }
      return savedBlock;
    },
    []
  );

  const applyOwnerSession = useCallback((session: OwnerSession) => {
    setActiveOwnerBearerToken(session.token);
    setOwnerSession(session);
    setAdminMode(true);
    if (!canEditContent(session.role)) {
      setEditWebsiteMode(false);
      setPreviewDraftMode(false);
    }
    setLoginModalOpen(false);
  }, []);

  const services = useMemo(
    () => mergeServiceOverrides(INITIAL_SERVICES, serviceOverrides),
    [serviceOverrides]
  );

  const searchParams = useMemo(() => new URLSearchParams(locationState.search), [locationState.search]);

  const logout = useCallback(async () => {
    const tokenToRevoke = ownerSession?.token || null;
    setActiveOwnerBearerToken(null);
    setOwnerSession(null);
    setAdminMode(false);
    setEditWebsiteMode(false);
    setPreviewDraftMode(false);
    void fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'X-Requested-With': 'ETC-Admin',
        ...(tokenToRevoke ? { Authorization: `Bearer ${tokenToRevoke}` } : {}),
      },
    }).catch(() => undefined);
    if (auth.currentUser) {
      await signOut(auth);
    }
    void refreshPublicContent();
  }, [ownerSession, refreshPublicContent]);

  const value: AppContextValue = useMemo(
    () => ({
      locale,
      dir,
      t,
      setLocale,
      toggleLocale,
      path: locationState.pathname,
      routePath,
      localizeHref,
      searchParams,
      navigate,
      searchOpen,
      setSearchOpen,
      services,
      refreshPublishedServices,
      applyServiceOverrideLocal,
      siteSettings,
      setSiteSettingsState,
      publishedArticles,
      refreshPublicContent,
      cmsContent,
      refreshAdminCmsContent,
      mutateCmsContent,
      user,
      authReady,
      staffRole,
      ownerSession,
      isAuthenticatedAdmin,
      activeAdminRole,
      loginModalOpen,
      setLoginModalOpen,
      adminMode,
      setAdminMode,
      editWebsiteMode,
      setEditWebsiteMode,
      previewDraftMode,
      setPreviewDraftMode,
      applyOwnerSession,
      logout,
      firebaseConnected,
    }),
    [
      locale,
      dir,
      t,
      setLocale,
      toggleLocale,
      locationState.pathname,
      routePath,
      localizeHref,
      searchParams,
      navigate,
      searchOpen,
      services,
      refreshPublishedServices,
      applyServiceOverrideLocal,
      siteSettings,
      publishedArticles,
      refreshPublicContent,
      cmsContent,
      refreshAdminCmsContent,
      mutateCmsContent,
      user,
      authReady,
      staffRole,
      ownerSession,
      isAuthenticatedAdmin,
      activeAdminRole,
      loginModalOpen,
      adminMode,
      editWebsiteMode,
      previewDraftMode,
      applyOwnerSession,
      logout,
      firebaseConnected,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
