import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  CORE_AVAILABLE_PRODUCT_IDS,
  INITIAL_ABOUT,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  REMOVED_GRILL_CATEGORY_IDS,
  REMOVED_GRILL_PRODUCT_IDS,
} from '../data/seedData';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminUser,
  subscribeAbout,
  subscribeCategories,
  subscribeProducts,
  subscribeReviews,
  subscribeSettings,
} from '../lib/firestoreStore';
import type {
  AboutContent,
  Category,
  CustomerReview,
  Product,
  RestaurantSettings,
} from '../types/restaurant';

interface ToastNotice {
  id: number;
  message: string;
  tone: 'gold' | 'red' | 'green';
}

interface StoreContextValue {
  // Routing
  currentPath: string;
  searchParams: URLSearchParams;
  navigate: (to: string) => void;

  // Storefront data (live synced from Firestore)
  categories: Category[];
  products: Product[];
  reviews: CustomerReview[];
  about: AboutContent;
  settings: RestaurantSettings;
  loading: boolean;
  refreshStorefront: () => Promise<void>;
  prependReview: (review: CustomerReview) => void;

  // Global search sync
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  // Firebase Auth & Admin verification
  authUser: User | null;
  authEmailVerified: boolean;
  authReady: boolean;
  isAdmin: boolean;
  signInAdminWithEmailPassword: (email: string, password: string) => Promise<void>;
  signInAdminWithGoogle: () => Promise<void>;
  sendAdminVerificationEmail: () => Promise<void>;
  refreshAdminVerification: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;

  // Notifications
  toast: ToastNotice | null;
  showToast: (message: string, tone?: 'gold' | 'red' | 'green') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [locationHref, setLocationHref] = useState<string>(
    () => window.location.pathname + window.location.search,
  );
  const [rawCategories, setRawCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [rawProducts, setRawProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [rawReviews, setRawReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [rawAbout, setRawAbout] = useState<AboutContent>(INITIAL_ABOUT);
  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toast, setToast] = useState<ToastNotice | null>(null);

  // Firebase Auth state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authEmailVerified, setAuthEmailVerified] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const showToast = useCallback(
    (message: string, tone: 'gold' | 'red' | 'green' = 'gold') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3200);
    },
    [],
  );

  // Subscribe to Firebase Auth state
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setAuthUser(user);
      setAuthEmailVerified(Boolean(user?.emailVerified));
      if (user) {
        const adminOk = await checkIsAdminUser(
          user.uid,
          user.email,
          user.emailVerified,
        );
        if (!active) return;
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Real-time Firestore listeners for public storefront collections
  useEffect(() => {
    const unsubs = [
      subscribeCategories(
        (list) => {
          setRawCategories(list);
          setLoading(false);
        },
        () => {
          setRawCategories(INITIAL_CATEGORIES);
          setLoading(false);
        },
      ),
      subscribeProducts(
        (list) => {
          setRawProducts(list);
          setLoading(false);
        },
        () => {
          setRawProducts(INITIAL_PRODUCTS);
          setLoading(false);
        },
      ),
      subscribeReviews(
        (list) => setRawReviews(list),
        () => setRawReviews(INITIAL_REVIEWS),
      ),
      subscribeSettings((nextSettings) => setSettings(nextSettings)),
      subscribeAbout((nextAbout) => setRawAbout(nextAbout)),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  // Until the admin signs in once and commits the atomic Firestore cleanup batch,
  // transparently hide legacy grill items and enforce the core availability defaults.
  // Once legacy grill documents and copy are cleaned in Firestore, this flag becomes false permanently
  // and every product's live Firestore isAvailable field is respected verbatim.
  const hasLegacyGrillsInFirestore = useMemo(
    () =>
      rawCategories.some((c) =>
        (REMOVED_GRILL_CATEGORY_IDS as readonly string[]).includes(c.id),
      ) ||
      rawProducts.some((p) =>
        (REMOVED_GRILL_PRODUCT_IDS as readonly string[]).includes(p.id),
      ) ||
      /مشويات|كباب|شيش|الفحم/.test(JSON.stringify(rawAbout)),
    [rawCategories, rawProducts, rawAbout],
  );

  const categories = useMemo(() => {
    const filtered = rawCategories.filter(
      (c) => !(REMOVED_GRILL_CATEGORY_IDS as readonly string[]).includes(c.id),
    );
    return filtered.length > 0 ? filtered : INITIAL_CATEGORIES;
  }, [rawCategories]);

  const products = useMemo(() => {
    const coreSet = new Set<string>(CORE_AVAILABLE_PRODUCT_IDS);
    return rawProducts
      .filter(
        (p) =>
          !(REMOVED_GRILL_PRODUCT_IDS as readonly string[]).includes(p.id) &&
          !(REMOVED_GRILL_CATEGORY_IDS as readonly string[]).includes(p.categoryId),
      )
      .map((p) => {
        const cleanedDesc =
          p.id === 'prod-extra-bbq' && /الفحم|الشواء/.test(p.description)
            ? 'صوص باربيكيو مدخن غني ولذيذ للسندوتشات والبطاطس.'
            : p.description;
        if (hasLegacyGrillsInFirestore) {
          return {
            ...p,
            description: cleanedDesc,
            isAvailable: coreSet.has(p.id),
            isBestSeller: coreSet.has(p.id),
          };
        }
        return cleanedDesc !== p.description ? { ...p, description: cleanedDesc } : p;
      });
  }, [rawProducts, hasLegacyGrillsInFirestore]);

  const reviews = useMemo(() => {
    if (!hasLegacyGrillsInFirestore) return rawReviews;
    return rawReviews.map((r) => {
      if (
        r.id === 'rev-1' &&
        /مشويات|كباب|شيش|الفحم/.test(`${r.orderedItem} ${r.comment}`)
      ) {
        return INITIAL_REVIEWS[0];
      }
      return r;
    });
  }, [rawReviews, hasLegacyGrillsInFirestore]);

  const about = useMemo(() => {
    if (
      hasLegacyGrillsInFirestore &&
      /مشويات|كباب|شيش|الفحم/.test(JSON.stringify(rawAbout))
    ) {
      return INITIAL_ABOUT;
    }
    return rawAbout;
  }, [rawAbout, hasLegacyGrillsInFirestore]);

  const signInAdminWithEmailPassword = useCallback(
    async (email: string, password: string) => {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = result.user;
      setAuthUser(user);
      setAuthEmailVerified(Boolean(user.emailVerified));
      const adminOk = await checkIsAdminUser(
        user.uid,
        user.email,
        user.emailVerified,
      );
      setIsAdmin(adminOk);
      setAuthReady(true);
    },
    [],
  );

  const signInAdminWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    setAuthUser(user);
    setAuthEmailVerified(Boolean(user.emailVerified));
    const adminOk = await checkIsAdminUser(
      user.uid,
      user.email,
      user.emailVerified,
    );
    setIsAdmin(adminOk);
    setAuthReady(true);
  }, []);

  const sendAdminVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('لم يتم تسجيل الدخول بعد');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAdminVerification = useCallback(async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!user) return false;
    await reload(user);
    await user.getIdToken(true);
    const refreshed = auth.currentUser;
    setAuthUser(refreshed);
    setAuthEmailVerified(Boolean(refreshed?.emailVerified));
    if (!refreshed) {
      setIsAdmin(false);
      return false;
    }
    const adminOk = await checkIsAdminUser(
      refreshed.uid,
      refreshed.email,
      refreshed.emailVerified,
    );
    setIsAdmin(adminOk);
    return adminOk;
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setAuthUser(null);
    setAuthEmailVerified(false);
    setIsAdmin(false);
  }, []);

  const refreshStorefront = useCallback(async () => {
    // Firestore onSnapshot subscriptions already keep storefront synchronized in real time.
    return Promise.resolve();
  }, []);

  const prependReview = useCallback((review: CustomerReview) => {
    setRawReviews((prev) => {
      if (prev.some((r) => r.id === review.id)) return prev;
      return [review, ...prev];
    });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setLocationHref(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', to);
    }
    setLocationHref(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const { currentPath, searchParams } = useMemo(() => {
    const [pathPart, queryPart = ''] = locationHref.split('?');
    return {
      currentPath: pathPart || '/',
      searchParams: new URLSearchParams(queryPart),
    };
  }, [locationHref]);

  const value: StoreContextValue = {
    currentPath,
    searchParams,
    navigate,
    categories,
    products,
    reviews,
    about,
    settings,
    loading,
    refreshStorefront,
    prependReview,
    globalSearch,
    setGlobalSearch,
    authUser,
    authEmailVerified,
    authReady,
    isAdmin,
    signInAdminWithEmailPassword,
    signInAdminWithGoogle,
    sendAdminVerificationEmail,
    refreshAdminVerification,
    signOutAdmin,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
