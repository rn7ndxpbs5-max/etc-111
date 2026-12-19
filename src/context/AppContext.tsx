import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { DEFAULT_SITE_SETTINGS } from '../data/companyProfile';
import { INITIAL_SERVICES } from '../data/serviceCatalog';
import { getUiCopy } from '../data/i18n';
import { auth, googleProvider, testFirestoreConnection } from '../firebase/config';
import {
  fetchPublishedServiceOverrides,
  fetchSiteSettings,
  resolveUserRole,
} from '../firebase/repository';
import type { Locale, ServiceItem, SiteSettings, StaffRole } from '../types/domain';
import { mergeServiceOverrides } from '../utils/catalogHelpers';

interface AppContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: ReturnType<typeof getUiCopy>;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  path: string;
  searchParams: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  services: ServiceItem[];
  refreshPublishedServices: () => Promise<void>;
  applyServiceOverrideLocal: (service: ServiceItem) => void;
  siteSettings: SiteSettings;
  setSiteSettingsState: (settings: SiteSettings) => void;
  user: User | null;
  authReady: boolean;
  staffRole: StaffRole | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  firebaseConnected: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCALE_STORAGE_KEY = 'etc_locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored === 'en' || stored === 'ar') return stored;
  const navLang = navigator.language?.toLowerCase() || '';
  return navLang.startsWith('ar') ? 'ar' : 'en';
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
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [firebaseConnected, setFirebaseConnected] = useState(true);

  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';
  const t = useMemo(() => getUiCopy(locale), [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale, dir]);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    testFirestoreConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });
    fetchSiteSettings().then((remote) => {
      if (active && remote) {
        setSiteSettingsState({ ...DEFAULT_SITE_SETTINGS, ...remote });
      }
    });
    fetchPublishedServiceOverrides().then((items) => {
      if (active && items.length > 0) setServiceOverrides(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const role = await resolveUserRole(nextUser.uid, nextUser.email, nextUser.emailVerified);
        setStaffRole(role);
      } else {
        setStaffRole(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    if (typeof window === 'undefined') return;
    const url = new URL(to, window.location.origin);
    const next = `${url.pathname}${url.search}`;
    if (opts?.replace) {
      window.history.replaceState({}, '', next);
    } else {
      window.history.pushState({}, '', next);
    }
    setLocationState({ pathname: url.pathname, search: url.search });
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const refreshPublishedServices = useCallback(async () => {
    const items = await fetchPublishedServiceOverrides();
    setServiceOverrides(items);
  }, []);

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

  const services = useMemo(
    () => mergeServiceOverrides(INITIAL_SERVICES, serviceOverrides),
    [serviceOverrides]
  );

  const searchParams = useMemo(() => new URLSearchParams(locationState.search), [locationState.search]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value: AppContextValue = useMemo(
    () => ({
      locale,
      dir,
      t,
      setLocale,
      toggleLocale,
      path: locationState.pathname,
      searchParams,
      navigate,
      searchOpen,
      setSearchOpen,
      services,
      refreshPublishedServices,
      applyServiceOverrideLocal,
      siteSettings,
      setSiteSettingsState,
      user,
      authReady,
      staffRole,
      signInWithGoogle,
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
      searchParams,
      navigate,
      searchOpen,
      services,
      refreshPublishedServices,
      applyServiceOverrideLocal,
      siteSettings,
      user,
      authReady,
      staffRole,
      signInWithGoogle,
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
