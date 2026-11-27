import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminAboutEditor } from '../components/AdminAboutEditor';
import { BrandImage } from '../components/BrandImage';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import {
  deleteCategoryFromFirestore,
  deleteOfferFromFirestore,
  deleteProductFromFirestore,
  ensureInitialFirestoreSeed,
  saveAboutToFirestore,
  saveCategoryToFirestore,
  saveOfferToFirestore,
  saveProductToFirestore,
  saveSettingsToFirestore,
  subscribeMessages,
  subscribeOrders,
  updateOrderStatusInFirestore,
} from '../lib/firestoreStore';
import type {
  AboutContent,
  Category,
  ContactMessage,
  Offer,
  Order,
  OrderStatus,
  Product,
  ProductVariant,
  RestaurantSettings,
} from '../types/restaurant';
import {
  buildWhatsAppUrl,
  formatPriceEGP,
  ORDER_STATUS_LABELS,
} from '../utils/commerce';

type AdminTab = 'orders' | 'products' | 'categories' | 'offers' | 'about' | 'settings';

const STATUS_OPTIONS: OrderStatus[] = [
  'new',
  'preparing',
  'delivering',
  'completed',
  'cancelled',
];

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  new: 'bg-[#FFC928] text-[#21120D]',
  preparing: 'bg-amber-600 text-white',
  delivering: 'bg-sky-700 text-white',
  completed: 'bg-[#1D8A4E] text-white',
  cancelled: 'bg-[#C91D16] text-white',
};

export function AdminDashboardPage() {
  const {
    categories,
    products,
    offers,
    about,
    settings,
    authUser,
    authEmailVerified,
    authReady,
    isAdmin,
    signInAdminWithEmailPassword,
    signInAdminWithGoogle,
    sendAdminVerificationEmail,
    refreshAdminVerification,
    signOutAdmin,
    showToast,
  } = useStore();

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [savingItem, setSavingItem] = useState(false);
  const seededOnceRef = useRef(false);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState(categories[0]?.id ?? '');
  const [prodDescription, setProdDescription] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodVariants, setProdVariants] = useState<ProductVariant[]>([]);
  const [prodImage, setProdImage] = useState<string>(BRAND_ASSETS.dishKoftaKebab);
  const [prodBestSeller, setProdBestSeller] = useState(false);
  const [prodAvailable, setProdAvailable] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form State
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catTagline, setCatTagline] = useState('');
  const [catImage, setCatImage] = useState<string>(BRAND_ASSETS.dishKoftaKebab);

  // Offer Form State
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerSubtitle, setOfferSubtitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerBadge, setOfferBadge] = useState('خصم 20%');
  const [offerOrigPrice, setOfferOrigPrice] = useState('');
  const [offerSalePrice, setOfferSalePrice] = useState('');
  const [offerImage, setOfferImage] = useState<string>(BRAND_ASSETS.heroGrillPlatter);
  const [offerActive, setOfferActive] = useState(true);
  const [offerFeatured, setOfferFeatured] = useState(false);

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<RestaurantSettings>(settings);
  const [deliveryFeeInput, setDeliveryFeeInput] = useState(
    settings.deliveryFee !== null ? String(settings.deliveryFee) : '',
  );

  useEffect(() => {
    setSettingsForm(settings);
    setDeliveryFeeInput(
      settings.deliveryFee !== null ? String(settings.deliveryFee) : '',
    );
  }, [settings]);

  useEffect(() => {
    if (!prodCategoryId && categories.length > 0) {
      setProdCategoryId(categories[0].id);
    }
  }, [categories, prodCategoryId]);

  // Seed initial catalog into Firestore on first verified admin session, and subscribe live to PII collections ONLY when authorized
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      setMessages([]);
      return;
    }

    if (!seededOnceRef.current) {
      seededOnceRef.current = true;
      void ensureInitialFirestoreSeed()
        .then((didSeed) => {
          if (didSeed) {
            showToast('تمت مزامنة بيانات المنيو الأولية مع قاعدة البيانات بنجاح', 'green');
          }
        })
        .catch(() => {
          seededOnceRef.current = false;
        });
    }

    const unsubOrders = subscribeOrders((list) => setOrders(list));
    const unsubMessages = subscribeMessages((list) => setMessages(list));

    return () => {
      unsubOrders();
      unsubMessages();
    };
  }, [authReady, isAdmin, showToast]);

  const handleEmailPasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = emailInput.trim();
    if (!cleanedEmail || !passwordInput) {
      setAuthError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setAuthError('');
    setAuthSubmitting(true);
    try {
      await signInAdminWithEmailPassword(cleanedEmail, passwordInput);
      setPasswordInput('');
      showToast('تم تسجيل الدخول بنجاح', 'green');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'يرجى تفعيل تسجيل الدخول بالبريد الإلكتروني وكلمة المرور من لوحة تحكم Firebase أولاً.',
        );
      } else if (code === 'auth/invalid-email') {
        setAuthError('صيغة البريد الإلكتروني غير صحيحة.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError(
          'تم إيقاف المحاولات مؤقتاً لكثرة المحاولات الخاطئة، يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
        );
      } else if (code === 'auth/user-disabled') {
        setAuthError('تم تعطيل هذا الحساب من لوحة تحكم Firebase.');
      } else {
        setAuthError('تعذر تسجيل الدخول. يرجى التأكد من البيانات والمحاولة مرة أخرى.');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthSubmitting(true);
    try {
      await signInAdminWithGoogle();
      showToast('تم التحقق من حسابك عبر Google بنجاح', 'green');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('يرجى السماح بالنوافذ المنبثقة (Popups) لتسجيل الدخول بحساب Google.');
      } else {
        setAuthError('تعذر تسجيل الدخول بحساب Google. يرجى المحاولة مرة أخرى.');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSendVerificationEmail = async () => {
    setVerificationBusy(true);
    try {
      await sendAdminVerificationEmail();
      setVerificationSent(true);
      showToast('تم إرسال رابط تفعيل البريد الإلكتروني إلى بريدك الوارد', 'green');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/too-many-requests') {
        showToast('تم إرسال رابط التفعيل بالفعل، يرجى الانتظار دقيقة قبل إعادة الإرسال', 'gold');
      } else {
        showToast('تعذر إرسال رابط التفعيل حالياً، يرجى المحاولة بعد قليل', 'red');
      }
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerificationBusy(true);
    try {
      const ok = await refreshAdminVerification();
      if (ok) {
        showToast('تم تأكيد بريدك الإلكتروني بنجاح — أهلاً بك في لوحة التحكم!', 'green');
      } else {
        showToast(
          'لم يتم تأكيد البريد الإلكتروني بعد، يرجى فتح الرابط المرسل في بريدك الوارد أولاً',
          'gold',
        );
      }
    } catch {
      showToast('تعذر تحديث حالة الحساب حالياً', 'red');
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setVerificationSent(false);
    setAuthError('');
    showToast('تم تسجيل الخروج من لوحة التحكم', 'gold');
  };

  const handleImageFileUpload = async (
    file: File | undefined,
    onSuccess: (url: string) => void,
  ) => {
    if (!file || !authUser) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('يرجى اختيار صورة بصيغة JPG أو PNG أو WebP فقط', 'red');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast('الحد الأقصى لحجم الصورة 4 ميجابايت', 'red');
      return;
    }

    setUploadingImage(true);
    try {
      const [dataUrl, idToken] = await Promise.all([
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('read failed'));
          reader.readAsDataURL(file);
        }),
        authUser.getIdToken(),
      ]);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || 'فشل رفع الصورة', 'red');
        return;
      }
      onSuccess(data.url);
      showToast('تم رفع الصورة بنجاح', 'green');
    } catch {
      showToast('تعذر رفع الصورة', 'red');
    } finally {
      setUploadingImage(false);
    }
  };

  // ---------------- Orders Actions ----------------
  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatusInFirestore(orderId, status);
      showToast(`تم تحديث حالة الطلب إلى "${ORDER_STATUS_LABELS[status]}"`, 'green');
    } catch {
      showToast('تعذر تحديث حالة الطلب', 'red');
    }
  };

  // ---------------- Product Actions ----------------
  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategoryId(categories[0]?.id ?? '');
    setProdDescription('');
    setProdPrice('');
    setProdVariants([]);
    setProdImage(BRAND_ASSETS.dishKoftaKebab);
    setProdBestSeller(false);
    setProdAvailable(true);
  };

  const startEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdCategoryId(product.categoryId);
    setProdDescription(product.description);
    setProdPrice(product.price !== null ? String(product.price) : '');
    setProdVariants(
      product.variants ? product.variants.map((v) => ({ ...v })) : [],
    );
    setProdImage(product.image);
    setProdBestSeller(Boolean(product.isBestSeller));
    setProdAvailable(product.isAvailable);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVariantChange = (
    idx: number,
    field: 'label' | 'price',
    rawValue: string,
  ) => {
    setProdVariants((prev) =>
      prev.map((variant, i) => {
        if (i !== idx) return variant;
        if (field === 'label') {
          return { ...variant, label: rawValue };
        }
        const parsed = Number(rawValue);
        return {
          ...variant,
          price: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
        };
      }),
    );
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodCategoryId) {
      showToast('يرجى إدخال اسم المنتج واختيار القسم', 'red');
      return;
    }

    setSavingItem(true);
    try {
      const cleanedVariants = prodVariants
        .filter((v) => v.label.trim().length > 0 && Number.isFinite(v.price))
        .map((v) => ({
          id: v.id || `var-${Date.now()}`,
          label: v.label.trim(),
          price: v.price,
        }));

      await saveProductToFirestore({
        id: editingProductId ?? undefined,
        name: prodName.trim(),
        categoryId: prodCategoryId,
        description: prodDescription.trim(),
        price: prodPrice.trim() === '' ? null : Number(prodPrice),
        variants: cleanedVariants.length > 0 ? cleanedVariants : undefined,
        image: prodImage,
        isBestSeller: prodBestSeller,
        isAvailable: prodAvailable,
      });

      showToast(
        editingProductId
          ? 'تم حفظ التعديلات وتحديث السعر للعملاء فوراً'
          : 'تمت إضافة المنتج الجديد ونشره فوراً',
        'green',
      );
      resetProductForm();
    } catch {
      showToast('تعذر حفظ المنتج في قاعدة البيانات', 'red');
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProductFromFirestore(id);
      if (editingProductId === id) resetProductForm();
      showToast('تم حذف المنتج نهائياً', 'red');
    } catch {
      showToast('تعذر حذف المنتج', 'red');
    }
  };

  // ---------------- Category Actions ----------------
  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatTagline('');
    setCatImage(BRAND_ASSETS.dishKoftaKebab);
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatTagline(cat.tagline);
    setCatImage(cat.image);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast('يرجى إدخال اسم القسم', 'red');
      return;
    }
    setSavingItem(true);
    try {
      const existing = editingCategoryId
        ? categories.find((c) => c.id === editingCategoryId)
        : undefined;
      await saveCategoryToFirestore({
        id: editingCategoryId ?? undefined,
        slug: existing?.slug,
        name: catName.trim(),
        tagline: catTagline.trim() || 'أشهى الأصناف الطازجة من دلع كرشك',
        image: catImage,
        sortOrder: existing?.sortOrder ?? categories.length + 1,
      });
      showToast(editingCategoryId ? 'تم تحديث القسم بنجاح' : 'تمت إضافة القسم الجديد', 'green');
      resetCategoryForm();
    } catch {
      showToast('تعذر حفظ القسم', 'red');
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const hasProducts = products.some((p) => p.categoryId === id);
    if (hasProducts) {
      showToast('لا يمكن حذف قسم يحتوي على منتجات. قم بنقل أو حذف المنتجات أولاً.', 'red');
      return;
    }
    try {
      await deleteCategoryFromFirestore(id);
      if (editingCategoryId === id) resetCategoryForm();
      showToast('تم حذف القسم', 'red');
    } catch {
      showToast('تعذر حذف القسم', 'red');
    }
  };

  // ---------------- Offer Actions ----------------
  const resetOfferForm = () => {
    setEditingOfferId(null);
    setOfferTitle('');
    setOfferSubtitle('');
    setOfferDesc('');
    setOfferBadge('عرض خاص');
    setOfferOrigPrice('');
    setOfferSalePrice('');
    setOfferImage(BRAND_ASSETS.heroGrillPlatter);
    setOfferActive(true);
    setOfferFeatured(false);
  };

  const startEditOffer = (offer: Offer) => {
    setEditingOfferId(offer.id);
    setOfferTitle(offer.title);
    setOfferSubtitle(offer.subtitle);
    setOfferDesc(offer.description);
    setOfferBadge(offer.discountBadge);
    setOfferOrigPrice(
      offer.originalPrice !== null ? String(offer.originalPrice) : '',
    );
    setOfferSalePrice(offer.offerPrice !== null ? String(offer.offerPrice) : '');
    setOfferImage(offer.image);
    setOfferActive(offer.isActive);
    setOfferFeatured(Boolean(offer.featured));
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) {
      showToast('يرجى إدخال عنوان العرض', 'red');
      return;
    }
    setSavingItem(true);
    try {
      await saveOfferToFirestore({
        id: editingOfferId ?? undefined,
        title: offerTitle.trim(),
        subtitle: offerSubtitle.trim() || 'عرض خاص من دلع كرشك',
        description: offerDesc.trim(),
        discountBadge: offerBadge.trim() || 'عرض خاص',
        originalPrice: offerOrigPrice.trim() === '' ? null : Number(offerOrigPrice),
        offerPrice: offerSalePrice.trim() === '' ? null : Number(offerSalePrice),
        image: offerImage,
        isActive: offerActive,
        featured: offerFeatured,
      });
      showToast(editingOfferId ? 'تم تعديل العرض ونشره فوراً' : 'تمت إضافة العرض الجديد', 'green');
      resetOfferForm();
    } catch {
      showToast('تعذر حفظ العرض', 'red');
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteOffer = async (id: string) => {
    try {
      await deleteOfferFromFirestore(id);
      if (editingOfferId === id) resetOfferForm();
      showToast('تم حذف العرض', 'red');
    } catch {
      showToast('تعذر حذف العرض', 'red');
    }
  };

  // ---------------- Settings Save ----------------
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingItem(true);
    try {
      await saveSettingsToFirestore({
        ...settingsForm,
        deliveryFee:
          deliveryFeeInput.trim() === '' ? null : Number(deliveryFeeInput),
      });
      showToast('تم حفظ إعدادات المطعم وتحديث الموقع للعملاء فوراً', 'green');
    } catch {
      showToast('تعذر حفظ الإعدادات', 'red');
    } finally {
      setSavingItem(false);
    }
  };

  const handleSaveAbout = async (
    payload: AboutContent & { managerName: string },
  ): Promise<boolean> => {
    try {
      const { managerName, ...aboutOnly } = payload;
      await saveAboutToFirestore(aboutOnly, settings, managerName);
      showToast('تم حفظ تعديلات صفحة من نحن وتحديثها فوراً', 'green');
      return true;
    } catch {
      showToast('تعذر حفظ تعديلات من نحن', 'red');
      return false;
    }
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast('تم نسخ رابط الموقع بنجاح — جاهز للمشاركة!', 'green'))
        .catch(() => showToast(`رابط الموقع: ${shareUrl}`, 'gold'));
    } else {
      showToast(`رابط الموقع: ${shareUrl}`, 'gold');
    }
  };

  // ---------------- Unauthenticated / Unauthorized Gate ----------------
  if (!authReady) {
    return (
      <div className="wood-bg min-h-[75vh] flex items-center justify-center p-4 py-14">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF2D9] text-[#21120D] p-8 shadow-2xl border-2 border-[#FFC928] text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#32130D] text-[#FFC928] flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-display font-extrabold text-base">
            جاري التحقق من صلاحيات الإدارة...
          </p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="wood-bg min-h-[75vh] flex items-center justify-center p-4 py-14">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF2D9] text-[#21120D] p-7 sm:p-9 shadow-2xl border-2 border-[#FFC928] space-y-6">
          <div className="text-center space-y-2.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#32130D] text-[#FFC928] flex items-center justify-center shadow-md">
              <Lock className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display font-black text-2xl text-[#21120D]">
              تسجيل دخول إدارة دلع كرشك
            </h1>
            <p className="text-xs text-[#32130D]/80 leading-relaxed">
              سجّل الدخول بالبريد الإلكتروني وكلمة المرور لإدارة الأسعار والمنتجات والعروض وصفحة من نحن ومتابعة الطلبات لحظة بلحظة.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#C91D16]/12 border border-[#C91D16] text-[#9D130E] text-xs font-bold leading-relaxed"
            >
              {authError}
            </div>
          )}

          <form
            onSubmit={(e) => void handleEmailPasswordSignIn(e)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-display font-extrabold text-[#32130D]"
              >
                البريد الإلكتروني للمدير
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.com"
                  data-testid="admin-email-input"
                  className="w-full rounded-xl bg-white border border-[#32130D]/20 focus:border-[#C91D16] focus:outline-none px-4 py-3 text-sm text-[#21120D] text-left placeholder:text-[#32130D]/40"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-display font-extrabold text-[#32130D]"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  data-testid="admin-password-input"
                  className="w-full rounded-xl bg-white border border-[#32130D]/20 focus:border-[#C91D16] focus:outline-none pl-11 pr-4 py-3 text-sm text-[#21120D] text-left placeholder:text-[#32130D]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute inset-y-0 left-0 px-3 flex items-center text-[#32130D]/60 hover:text-[#32130D] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              data-testid="email-admin-signin"
              className="w-full py-3.5 px-5 rounded-xl bg-[#C91D16] hover:bg-[#9D130E] disabled:opacity-60 text-white font-display font-black text-base shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>
                {authSubmitting ? 'جاري التحقق من البيانات...' : 'دخول لوحة التحكم'}
              </span>
            </button>
          </form>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-[#32130D]/15" />
            <span className="text-[11px] font-bold text-[#32130D]/55">أو</span>
            <span className="h-px flex-1 bg-[#32130D]/15" />
          </div>

          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={authSubmitting}
            data-testid="google-admin-signin"
            className="w-full py-3 px-5 rounded-xl bg-[#32130D] hover:bg-[#491B12] disabled:opacity-60 text-[#FFC928] font-display font-extrabold text-sm shadow transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span>الدخول بحساب Google</span>
          </button>

          <p className="text-[11px] text-center text-[#32130D]/65 leading-relaxed">
            جميع التعديلات والأسعار والطلبات محفوظة ومُزامنة مباشرة عبر قاعدة بيانات سحابية آمنة.
          </p>
        </div>
      </div>
    );
  }

  if (!authEmailVerified) {
    return (
      <div className="wood-bg min-h-[75vh] flex items-center justify-center p-4 py-14">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF2D9] text-[#21120D] p-7 sm:p-9 shadow-2xl border-2 border-[#FFC928] space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#32130D] text-[#FFC928] flex items-center justify-center shadow-md">
            <Mail className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display font-black text-2xl text-[#21120D]">
              تفعيل البريد الإلكتروني مطلوب
            </h1>
            <p className="text-sm text-[#32130D]/85 leading-relaxed">
              لحماية لوحة التحكم، يرجى تأكيد البريد الإلكتروني{' '}
              <span dir="ltr" className="font-bold text-[#21120D] inline-block">
                {authUser.email}
              </span>{' '}
              مرة واحدة عبر رابط التفعيل.
            </p>
          </div>

          {verificationSent && (
            <div className="p-3 rounded-xl bg-[#1D8A4E]/12 border border-[#1D8A4E] text-[#146538] text-xs font-bold leading-relaxed">
              تم إرسال رسالة التفعيل! افتح بريدك الوارد (أو مجلد الرسائل غير المرغوب فيها Spam)، اضغط على الرابط، ثم اضغط زر الدخول بالأسفل.
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={verificationBusy}
              onClick={() => void handleSendVerificationEmail()}
              data-testid="send-verification-email"
              className="w-full py-3 px-5 rounded-xl bg-[#C91D16] hover:bg-[#9D130E] disabled:opacity-60 text-white font-display font-black text-sm shadow cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>
                {verificationBusy
                  ? 'جاري المعالجة...'
                  : verificationSent
                    ? 'إعادة إرسال رابط التفعيل'
                    : 'إرسال رابط التفعيل للبريد الإلكتروني'}
              </span>
            </button>

            <button
              type="button"
              disabled={verificationBusy}
              onClick={() => void handleRefreshVerification()}
              data-testid="refresh-verification-status"
              className="w-full py-3 px-5 rounded-xl bg-[#1D8A4E] hover:bg-[#166D3D] disabled:opacity-60 text-white font-display font-black text-sm shadow cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>لقد فعّلت البريد — دخول لوحة التحكم</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full py-2.5 px-5 rounded-xl bg-[#32130D]/10 hover:bg-[#32130D]/15 text-[#32130D] font-display font-extrabold text-xs cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="wood-bg min-h-[75vh] flex items-center justify-center p-4 py-14">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF2D9] text-[#21120D] p-7 sm:p-9 shadow-2xl border-2 border-[#C91D16] space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C91D16] text-white flex items-center justify-center shadow-md">
            <ShieldAlert className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display font-black text-2xl text-[#C91D16]">
              حساب غير مصرح له بالإدارة
            </h1>
            <p className="text-sm text-[#32130D]/85 leading-relaxed">
              الحساب المسجل حالياً ({authUser.email ?? 'غير معروف'}) لا يملك صلاحية الدخول إلى لوحة تحكم دلع كرشك.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full py-3 px-5 rounded-xl bg-[#32130D] hover:bg-[#491B12] text-[#FFC928] font-display font-black text-sm cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>تسجيل الخروج والتبديل لحساب المدير</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'orders', label: `الطلبات (${orders.length})`, icon: ShoppingBag },
    { id: 'products', label: `المنتجات (${products.length})`, icon: Package },
    { id: 'categories', label: `الأقسام (${categories.length})`, icon: FolderKanban },
    { id: 'offers', label: `العروض (${offers.length})`, icon: Tag },
    { id: 'about', label: 'من نحن', icon: FileText },
    { id: 'settings', label: 'إعدادات المطعم', icon: Settings },
  ];

  return (
    <div className="wood-bg min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#32130D] border-2 border-[#FFC928]/40 rounded-3xl p-5 sm:p-6 shadow-xl">
          <div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#FFC928]">
              لوحة إدارة {settings.brandName}
            </h1>
            <p className="text-xs sm:text-sm text-[#FFF2D9]/80 mt-1">
              أي تعديل في الأسعار أو المنتجات أو العروض يظهر عند العملاء فوراً وبشكل دائم.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {authUser.email && (
              <span
                dir="ltr"
                className="px-3 py-1.5 rounded-xl bg-[#21120D] border border-[#FFC928]/25 text-[#FFF2D9]/85 text-xs font-medium"
              >
                {authUser.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C91D16] hover:bg-[#9D130E] text-white font-display font-bold text-xs cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="أقسام لوحة التحكم">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-display font-extrabold text-sm transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FFC928] text-[#21120D] shadow-lg'
                    : 'bg-[#32130D] text-[#FFF2D9] border border-[#FFC928]/25 hover:border-[#FFC928]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-2 rounded-xl text-xs font-display font-bold cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-[#C91D16] text-white'
                    : 'bg-[#32130D] text-[#FFF2D9]'
                }`}
              >
                الكل ({orders.length})
              </button>
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-4 py-2 rounded-xl text-xs font-display font-bold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#C91D16] text-white'
                      : 'bg-[#32130D] text-[#FFF2D9]'
                  }`}
                >
                  {ORDER_STATUS_LABELS[st]} (
                  {orders.filter((o) => o.status === st).length})
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl bg-[#32130D] border border-[#FFC928]/25 p-10 text-center text-[#FFF2D9]/80">
                لا توجد طلبات واردة في هذا القسم حالياً.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl bg-[#FFF2D9] text-[#21120D] p-5 shadow-xl border-2 border-[#FFC928]/40 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#32130D]/10 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-display font-black text-lg text-[#C91D16]">
                          #{order.orderNumber}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-display font-bold ${STATUS_BADGE_CLASS[order.status]}`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                        <span className="text-xs text-[#32130D]/70 tabular-nums">
                          {new Date(order.createdAt).toLocaleString('ar-EG')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <label htmlFor={`status-${order.id}`} className="sr-only">
                          تحديث حالة الطلب {order.orderNumber}
                        </label>
                        <select
                          id={`status-${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            void handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus,
                            )
                          }
                          className="rounded-xl bg-white border border-[#32130D]/20 px-3 py-2 text-xs font-bold"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>

                        <a
                          href={buildWhatsAppUrl(
                            order.phone,
                            `مرحباً ${order.customerName}، بخصوص طلبك رقم #${order.orderNumber} من مطعم ${settings.brandName}: حالة الطلب الآن "${ORDER_STATUS_LABELS[order.status]}".`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#1D8A4E] text-white text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>واتساب العميل</span>
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="space-y-1">
                        <div className="text-xs text-[#32130D]/65">بيانات العميل</div>
                        <div className="font-bold">{order.customerName}</div>
                        <div className="tabular-nums text-right" dir="ltr">
                          {order.phone}
                        </div>
                        <div className="text-xs text-[#32130D]/85">{order.address}</div>
                        {order.notes && (
                          <div className="text-xs text-[#C91D16] font-bold">
                            ملاحظات: {order.notes}
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <div className="text-xs text-[#32130D]/65">الأصناف المطلوبة</div>
                        <ul className="space-y-1 text-xs bg-white/80 rounded-xl p-3 border border-[#32130D]/10">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${item.productId}-${idx}`}
                              className="flex items-center justify-between gap-2"
                            >
                              <span>
                                <strong>{item.name}</strong>
                                {item.variantLabel ? ` (${item.variantLabel})` : ''} ×{' '}
                                {item.quantity}
                              </span>
                              <span className="font-bold tabular-nums text-[#C91D16]">
                                {formatPriceEGP(item.lineTotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm font-display font-black">
                          <span>
                            الفرعي: {formatPriceEGP(order.subtotal)} · التوصيل:{' '}
                            {order.deliveryFee !== null
                              ? formatPriceEGP(order.deliveryFee)
                              : 'حسب المنطقة'}
                          </span>
                          <span className="text-[#C91D16] text-base tabular-nums">
                            الإجمالي: {formatPriceEGP(order.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Add / Edit Product Form */}
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-5 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 shadow-2xl border-2 border-[#FFC928] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-black text-xl text-[#C91D16]">
                  {editingProductId ? 'تعديل منتج' : 'إضافة منتج جديد'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs font-bold text-[#32130D] underline cursor-pointer"
                  >
                    إلغاء التعديل
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-prod-name" className="block text-xs font-bold">
                  اسم المنتج *
                </label>
                <input
                  id="admin-prod-name"
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="مثال: طاجن كفتة بالجبنة"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="admin-prod-cat" className="block text-xs font-bold">
                    القسم *
                  </label>
                  <select
                    id="admin-prod-cat"
                    value={prodCategoryId}
                    onChange={(e) => setProdCategoryId(e.target.value)}
                    className="w-full rounded-xl bg-white px-3 py-2.5 text-sm border border-[#32130D]/20"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="admin-prod-price" className="block text-xs font-bold">
                    السعر (ج.م)
                  </label>
                  <input
                    id="admin-prod-price"
                    type="number"
                    min="0"
                    step="0.5"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="اتركه فارغاً ليُحدد عند التأكيد"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                  />
                </div>
              </div>

              {/* Optional Product Variants (e.g. عيش بلدي / فينو / طلب كامل) */}
              <div className="space-y-2 rounded-2xl bg-white/75 p-3.5 border border-[#32130D]/15">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#32130D]">
                    أحجام أو خيارات إضافية (اختياري)
                  </span>
                  {prodVariants.length < 8 && (
                    <button
                      type="button"
                      onClick={() =>
                        setProdVariants((prev) => [
                          ...prev,
                          {
                            id: `var-${Date.now()}-${prev.length}`,
                            label: '',
                            price: Number(prodPrice) || 0,
                          },
                        ])
                      }
                      className="text-xs font-extrabold text-[#C91D16] hover:underline cursor-pointer"
                    >
                      + إضافة خيار
                    </button>
                  )}
                </div>
                {prodVariants.length > 0 && (
                  <div className="space-y-2">
                    {prodVariants.map((variant, idx) => (
                      <div key={variant.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={variant.label}
                          onChange={(e) =>
                            handleVariantChange(idx, 'label', e.target.value)
                          }
                          placeholder="مثال: عيش بلدي"
                          aria-label={`اسم الخيار ${idx + 1}`}
                          className="flex-1 rounded-xl bg-white px-3 py-2 text-xs border border-[#32130D]/20"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={variant.price}
                          onChange={(e) =>
                            handleVariantChange(idx, 'price', e.target.value)
                          }
                          placeholder="السعر"
                          aria-label={`سعر الخيار ${idx + 1}`}
                          className="w-24 rounded-xl bg-white px-3 py-2 text-xs border border-[#32130D]/20"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProdVariants((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label={`حذف الخيار ${idx + 1}`}
                          className="p-2 rounded-lg text-[#C91D16] hover:bg-[#C91D16]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-prod-desc" className="block text-xs font-bold">
                  وصف المنتج
                </label>
                <textarea
                  id="admin-prod-desc"
                  rows={2}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  placeholder="وصف شهي ومختصر للمنتج..."
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>

              {/* Image Upload & Preview */}
              <div className="space-y-2">
                <span className="block text-xs font-bold">صورة المنتج</span>
                <div className="flex items-center gap-3">
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#21120D] shrink-0 border border-[#32130D]/20">
                    <BrandImage
                      src={prodImage}
                      alt="معاينة صورة المنتج"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#32130D] hover:bg-[#491B12] text-[#FFC928] font-display font-bold text-xs cursor-pointer">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{uploadingImage ? 'جاري الرفع...' : 'رفع صورة من جهازك'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) =>
                        void handleImageFileUpload(e.target.files?.[0], setProdImage)
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-bold pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodAvailable}
                    onChange={(e) => setProdAvailable(e.target.checked)}
                    className="accent-[#C91D16] w-4 h-4"
                  />
                  <span>متوفر للطلب</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodBestSeller}
                    onChange={(e) => setProdBestSeller(e.target.checked)}
                    className="accent-[#C91D16] w-4 h-4"
                  />
                  <span>عرض في الأكثر طلباً</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingItem}
                className="w-full py-3 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] disabled:opacity-60 text-[#21120D] font-display font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {editingProductId ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{savingItem ? 'جاري الحفظ...' : 'حفظ التعديلات ونشرها فوراً'}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{savingItem ? 'جاري الإضافة...' : 'إضافة المنتج للمنيو'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Product List */}
            <div className="lg:col-span-7 space-y-3">
              {products.map((product) => {
                const catNameLabel =
                  categories.find((c) => c.id === product.categoryId)?.name ?? '';
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#32130D] border border-[#FFC928]/25"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#21120D]">
                      <BrandImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-sm text-[#FFF2D9] truncate">
                          {product.name}
                        </h3>
                        {!product.isAvailable && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#C91D16] text-white font-bold">
                            غير متوفر
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#FFC928] tabular-nums mt-0.5">
                        {catNameLabel} · {formatPriceEGP(product.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduct(product)}
                        aria-label={`تعديل ${product.name}`}
                        className="p-2 rounded-xl bg-[#21120D] text-[#FFC928] hover:bg-[#FFC928] hover:text-[#21120D] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(product.id)}
                        aria-label={`حذف ${product.name}`}
                        className="p-2 rounded-xl bg-[#21120D] text-[#FFF2D9]/75 hover:bg-[#C91D16] hover:text-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === 'categories' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 shadow-2xl border-2 border-[#FFC928] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-black text-xl text-[#C91D16]">
                  {editingCategoryId ? 'تعديل قسم' : 'إضافة قسم جديد'}
                </h2>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    إلغاء
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-cat-name" className="block text-xs font-bold">
                  اسم القسم *
                </label>
                <input
                  id="admin-cat-name"
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="مثال: طواجن وحلويات"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-cat-tagline" className="block text-xs font-bold">
                  جملة تعريفية للقسم
                </label>
                <input
                  id="admin-cat-tagline"
                  type="text"
                  value={catTagline}
                  onChange={(e) => setCatTagline(e.target.value)}
                  placeholder="مثال: أشهى الطواجن الساخنة من الفرن"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>

              <label className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#32130D] text-[#FFC928] font-display font-bold text-xs cursor-pointer">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>رفع صورة للقسم</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    void handleImageFileUpload(e.target.files?.[0], setCatImage)
                  }
                />
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-sm cursor-pointer"
              >
                {editingCategoryId ? 'حفظ التعديل' : 'إضافة القسم'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#32130D] border border-[#FFC928]/25"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                    <BrandImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-base text-[#FFC928]">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#FFF2D9]/80 truncate">{cat.tagline}</p>
                    <p className="text-[11px] text-[#FFF2D9]/60 mt-0.5 tabular-nums">
                      عدد المنتجات: {products.filter((p) => p.categoryId === cat.id).length}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditCategory(cat)}
                      aria-label={`تعديل قسم ${cat.name}`}
                      className="p-2 rounded-xl bg-[#21120D] text-[#FFC928] hover:bg-[#FFC928] hover:text-[#21120D] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCategory(cat.id)}
                      aria-label={`حذف قسم ${cat.name}`}
                      className="p-2 rounded-xl bg-[#21120D] text-[#FFF2D9]/75 hover:bg-[#C91D16] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: OFFERS */}
        {activeTab === 'offers' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveOffer}
              className="lg:col-span-5 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 shadow-2xl border-2 border-[#FFC928] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-black text-xl text-[#C91D16]">
                  {editingOfferId ? 'تعديل عرض' : 'إضافة عرض جديد'}
                </h2>
                {editingOfferId && (
                  <button
                    type="button"
                    onClick={resetOfferForm}
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    إلغاء
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="عنوان العرض *"
                aria-label="عنوان العرض"
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={offerSubtitle}
                  onChange={(e) => setOfferSubtitle(e.target.value)}
                  placeholder="عنوان فرعي"
                  aria-label="عنوان فرعي للعرض"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
                <input
                  type="text"
                  value={offerBadge}
                  onChange={(e) => setOfferBadge(e.target.value)}
                  placeholder="شارة الخصم (مثال: خصم 20%)"
                  aria-label="شارة الخصم"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  value={offerOrigPrice}
                  onChange={(e) => setOfferOrigPrice(e.target.value)}
                  placeholder="السعر قبل الخصم (ج.م)"
                  aria-label="السعر قبل الخصم"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
                <input
                  type="number"
                  min="0"
                  value={offerSalePrice}
                  onChange={(e) => setOfferSalePrice(e.target.value)}
                  placeholder="سعر العرض (ج.م)"
                  aria-label="سعر العرض"
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>
              <textarea
                rows={2}
                value={offerDesc}
                onChange={(e) => setOfferDesc(e.target.value)}
                placeholder="تفاصيل العرض ومكوناته..."
                aria-label="تفاصيل العرض"
                className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
              />

              <label className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#32130D] text-[#FFC928] font-display font-bold text-xs cursor-pointer">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>رفع صورة للعرض</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    void handleImageFileUpload(e.target.files?.[0], setOfferImage)
                  }
                />
              </label>

              <div className="flex gap-4 text-xs font-bold">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offerActive}
                    onChange={(e) => setOfferActive(e.target.checked)}
                    className="accent-[#C91D16] w-4 h-4"
                  />
                  <span>عرض مفعل</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offerFeatured}
                    onChange={(e) => setOfferFeatured(e.target.checked)}
                    className="accent-[#C91D16] w-4 h-4"
                  />
                  <span>عرض رئيسي بالصفحة الرئيسية</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-sm cursor-pointer"
              >
                {editingOfferId ? 'حفظ تعديل العرض' : 'إضافة العرض'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-[#32130D] border border-[#FFC928]/25"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                    <BrandImage
                      src={offer.image}
                      alt={offer.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-base text-[#FFC928] truncate">
                        {offer.title}
                      </h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#C91D16] text-white font-bold">
                        {offer.discountBadge}
                      </span>
                    </div>
                    <p className="text-xs text-[#FFF2D9]/80 tabular-nums mt-0.5">
                      {formatPriceEGP(offer.offerPrice)} ·{' '}
                      {offer.isActive ? 'مفعل' : 'متوقف'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditOffer(offer)}
                      aria-label={`تعديل عرض ${offer.title}`}
                      className="p-2 rounded-xl bg-[#21120D] text-[#FFC928] hover:bg-[#FFC928] hover:text-[#21120D] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteOffer(offer.id)}
                      aria-label={`حذف عرض ${offer.title}`}
                      className="p-2 rounded-xl bg-[#21120D] text-[#FFF2D9]/75 hover:bg-[#C91D16] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: ABOUT US EDITOR */}
        {activeTab === 'about' && (
          <AdminAboutEditor
            about={about}
            settings={settings}
            uploadingImage={uploadingImage}
            onUploadImage={handleImageFileUpload}
            onSaveAbout={handleSaveAbout}
            onCopyShareLink={handleCopyShareLink}
          />
        )}

        {/* TAB 6: SETTINGS & MESSAGES */}
        {activeTab === 'settings' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928] space-y-4"
            >
              <h2 className="font-display font-black text-xl text-[#C91D16]">
                إعدادات المطعم والواتساب والتوصيل
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="set-wa" className="block text-xs font-bold">
                    رقم واتساب الطلبات (قابل للتعديل)
                  </label>
                  <input
                    id="set-wa"
                    type="text"
                    dir="ltr"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="set-phone" className="block text-xs font-bold">
                    رقم هاتف المطعم
                  </label>
                  <input
                    id="set-phone"
                    type="text"
                    dir="ltr"
                    value={settingsForm.phoneNumber}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        phoneNumber: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="set-wallet" className="block text-xs font-bold">
                    رقم فودافون كاش / انستاباي
                  </label>
                  <input
                    id="set-wallet"
                    type="text"
                    dir="ltr"
                    value={settingsForm.walletNumber}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        walletNumber: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 text-right"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="set-delivery" className="block text-xs font-bold">
                    رسوم التوصيل (ج.م — اتركه فارغاً للتحديد حسب المنطقة)
                  </label>
                  <input
                    id="set-delivery"
                    type="number"
                    min="0"
                    step="1"
                    value={deliveryFeeInput}
                    onChange={(e) => setDeliveryFeeInput(e.target.value)}
                    placeholder="مثال: 20"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="set-address" className="block text-xs font-bold">
                  عنوان المطعم
                </label>
                <input
                  id="set-address"
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="set-hours" className="block text-xs font-bold">
                    مواعيد العمل
                  </label>
                  <input
                    id="set-hours"
                    type="text"
                    value={settingsForm.workingHours}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        workingHours: e.target.value,
                      }))
                    }
                    placeholder="مثال: يومياً من 12 ظهراً حتى 2 صباحاً"
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="set-maps" className="block text-xs font-bold">
                    رابط خرائط جوجل
                  </label>
                  <input
                    id="set-maps"
                    type="url"
                    dir="ltr"
                    value={settingsForm.mapsUrl}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, mapsUrl: e.target.value }))
                    }
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 text-right"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-base cursor-pointer"
              >
                حفظ الإعدادات
              </button>
            </form>

            {/* Incoming Contact Messages */}
            <div className="lg:col-span-5 rounded-3xl bg-[#32130D] border border-[#FFC928]/30 p-6 space-y-4">
              <h2 className="font-display font-black text-xl text-[#FFC928]">
                رسائل ومقترحات العملاء ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[#FFF2D9]/75">
                  لا توجد رسائل جديدة من صفحة اتصل بنا حتى الآن.
                </p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="p-3.5 rounded-2xl bg-[#21120D] border border-[#FFC928]/15 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between text-[#FFC928] font-bold">
                        <span>{msg.name}</span>
                        {msg.phone && <span dir="ltr">{msg.phone}</span>}
                      </div>
                      <p className="text-[#FFF2D9]/90 leading-relaxed">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
