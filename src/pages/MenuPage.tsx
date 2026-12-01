import { useEffect, useMemo, useState } from 'react';
import {
  Coffee,
  Search,
  Sparkles,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { ProductCard } from '../components/ProductCard';
import { StickyCartBar } from '../components/StickyCartBar';
import { WaveDivider } from '../components/WaveDivider';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';

function getCategoryIcon(slug: string) {
  if (slug.includes('drink')) return Coffee;
  if (slug.includes('extra')) return Sparkles;
  if (slug.includes('syrian')) return Utensils;
  return UtensilsCrossed;
}

export function MenuPage() {
  const { categories, products, searchParams, globalSearch, setGlobalSearch } =
    useStore();

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || globalSearch || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setSelectedCategory(paramCat);
    const paramQ = searchParams.get('q');
    if (paramQ !== null) {
      setSearchQuery(paramQ);
      setGlobalSearch(paramQ);
    }
  }, [searchParams, setGlobalSearch]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        selectedCategory === 'all' || p.categoryId === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.variants?.some((v) => v.label.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  const groupedSections = useMemo(() => {
    const activeCats =
      selectedCategory === 'all'
        ? categories
        : categories.filter((c) => c.id === selectedCategory);

    return activeCats
      .map((cat) => ({
        category: cat,
        items: filteredProducts
          .filter((p) => p.categoryId === cat.id)
          .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable)),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredProducts, selectedCategory]);

  return (
    <div className="wood-bg min-h-screen flex flex-col">
      {/* Menu Hero Banner — Matches Reference Image 5 */}
      <section className="relative overflow-hidden py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 text-center lg:text-right space-y-4">
              <div className="inline-block wood-plank-surface border-2 border-[#FFC928]/40 rounded-3xl px-7 py-5">
                <p className="font-display font-bold text-sm text-[#FFF2D9]">منيو</p>
                <h1 className="font-display font-black text-4xl sm:text-5xl hero-gold-title">
                  دلع كرشك
                </h1>
                <div className="mt-2 inline-block px-4 py-1 rounded-lg bg-[#C91D16] text-white font-display font-extrabold text-sm">
                  أكل شعبي بطعم مختلف
                </div>
              </div>
              <p className="font-display font-bold text-lg text-[#FFC928]">
                الطعم اللي يخليك ترجع تاني
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border-2 border-[#FFC928]/40 shadow-2xl aspect-[16/9]">
                <BrandImage
                  src={BRAND_ASSETS.dishKebda}
                  alt="منيو أكلات دلع كرشك الشعبية"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="footerWave" />

      {/* Search + Category Filter Tabs */}
      <section className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {/* Search Input */}
          <div className="max-w-xl mx-auto relative">
            <label htmlFor="menu-search-input" className="sr-only">
              ابحث في المنيو بالاسم أو الوصف
            </label>
            <input
              id="menu-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setGlobalSearch(e.target.value);
              }}
              placeholder="ابحث عن كبدة، مخ، كفتة، حواوشي، سوري..."
              className="w-full py-3.5 pr-5 pl-12 rounded-2xl bg-[#FFF2D9] text-[#21120D] placeholder:text-[#32130D]/55 font-medium text-sm border-2 border-[#FFC928] shadow-lg focus:outline-none focus:ring-2 focus:ring-[#C91D16]"
            />
            <Search
              className="w-5 h-5 text-[#C91D16] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Horizontal Category Filter Bar matching Reference Image 5 */}
          <div
            className="flex flex-wrap items-center justify-center gap-2.5"
            role="tablist"
            aria-label="تصفية المنيو حسب القسم"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display font-extrabold text-sm transition-all cursor-pointer whitespace-nowrap shadow-md ${
                selectedCategory === 'all'
                  ? 'bg-[#C91D16] text-white border-2 border-[#FFC928]'
                  : 'bg-[#FFF2D9] text-[#21120D] hover:bg-[#FFC928]'
              }`}
            >
              <span>كل الأصناف ({products.length})</span>
            </button>

            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.slug);
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display font-extrabold text-sm transition-all cursor-pointer whitespace-nowrap shadow-md ${
                    active
                      ? 'bg-[#C91D16] text-white border-2 border-[#FFC928]'
                      : 'bg-[#FFF2D9] text-[#21120D] hover:bg-[#FFC928]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${active ? 'text-[#FFC928]' : 'text-[#C91D16]'}`}
                    aria-hidden="true"
                  />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categorized Product Grids */}
      <section className="flex-1 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {groupedSections.length === 0 ? (
            <div className="rounded-3xl bg-[#32130D]/90 border border-[#FFC928]/30 p-10 text-center space-y-4">
              <p className="font-display font-black text-2xl text-[#FFC928]">
                لا توجد أصناف مطابقة لبحثك
              </p>
              <p className="text-sm text-[#FFF2D9]/80">
                جرب كلمة بحث أخرى أو اختر "كل الأصناف" لاستعراض القائمة بالكامل.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setGlobalSearch('');
                  setSelectedCategory('all');
                }}
                className="px-6 py-2.5 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-extrabold text-sm cursor-pointer"
              >
                إعادة ضبط البحث
              </button>
            </div>
          ) : (
            groupedSections.map(({ category, items }) => {
              const Icon = getCategoryIcon(category.slug);
              return (
                <div key={category.id} className="space-y-6">
                  {/* Section Title Ribbon matching Reference Image 5 */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-[#FFC928]/20 pb-4">
                    <div className="inline-flex items-center gap-2.5 px-6 py-2 rounded-2xl bg-[#C91D16] text-white shadow-lg border border-[#FFC928]/40">
                      <Icon className="w-5 h-5 text-[#FFC928]" aria-hidden="true" />
                      <h2 className="font-display font-black text-2xl">
                        {category.name}
                      </h2>
                    </div>
                    <p className="font-display font-bold text-sm sm:text-base text-[#FFC928]">
                      {category.tagline}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {items.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <StickyCartBar />
    </div>
  );
}
