import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    ShoppingBag,
    Star,
    Truck,
    Package,
    ChevronLeft,
    ChevronRight,
    Facebook,
    Instagram,
    Twitter,
    Linkedin,
    Youtube,
    Phone,
    Mail,
    MapPin,
    CheckCircle2,
    Minus,
    Plus,
    X,
} from 'lucide-react';
import useSubWebData from './useSubWebData';
import Loader from '../../Loader/Loader';

// ---------- small helpers ----------
const currency = (n) => `৳${Number(n || 0).toLocaleString('en-BD')}`;

const discountOf = (sell, original) => {
    if (!original || original <= sell) return 0;
    return Math.round(((original - sell) / original) * 100);
};

const SubWeb = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const { subWebData, isLoading } = useSubWebData();

    // ---------- view / toggle state ----------
    const [view, setView] = useState('home'); // 'home' | 'details' | 'checkout'
    const [activeProduct, setActiveProduct] = useState(null);
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [qty, setQty] = useState(1);

    const [searchTerm, setSearchTerm] = useState('');
    const [searchOpen, setSearchOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState('সব');

    const [orderConfirmed, setOrderConfirmed] = useState(false);
    const [deliveryForm, setDeliveryForm] = useState({
        name: '',
        phone: '',
        address: '',
        district: '',
        thana: '',
        note: '',
    });

    const products = subWebData?.products || [];

    // ---------- derived data ----------
    const categories = useMemo(() => {
        const unique = [...new Set(products.map((p) => p.main_category).filter(Boolean))];
        return unique.slice(0, 5);
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const matchesCategory = activeCategory === 'সব' || p.main_category === activeCategory;
            const matchesSearch = (p.title || '').toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, activeCategory, searchTerm]);

    // ---------- navigation handlers (all in-place toggles, no routing) ----------
    const goHome = () => {
        setView('home');
        setActiveProduct(null);
        setOrderConfirmed(false);
    };

    const openProduct = (product) => {
        setActiveProduct(product);
        setActiveImgIdx(0);
        setQty(1);
        setView('details');
    };

    const openCheckout = () => setView('checkout');

    const backFromCheckout = () => setView('details');

    const handleCategoryClick = (cat) => {
        setActiveCategory(cat);
        setSearchTerm('');
        setSearchOpen(false);
        setView('home');
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setActiveCategory('সব');
        setView('home');
    };

    const handleDeliveryChange = (field) => (e) =>
        setDeliveryForm((prev) => ({ ...prev, [field]: e.target.value }));

    const handleConfirmOrder = (e) => {
        e.preventDefault();
        const sku = activeProduct?.sku?.[0] || {};
        const orderPayload = {
            productId: activeProduct?.productId,
            title: activeProduct?.title,
            unitPrice: sku.sell_price,
            quantity: qty,
            totalPrice: (sku.sell_price || 0) * qty,
            delivery: deliveryForm,
            placedAt: new Date().toISOString(),
        };
        console.log(orderPayload);
        setOrderConfirmed(true);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-white text-blue-600">
                <Loader />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-slate-800 flex flex-col antialiased">
            {/* ---------------- NAVBAR ---------------- */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
                <div className="w-11/12 max-w-7xl mx-auto">
                    <div className="flex items-center justify-between gap-4 h-16">
                        <button onClick={goHome} className="shrink-0">
                            <img src={subWebData?.logo} alt="Logo" className="h-9 w-auto object-contain" />
                        </button>

                        {/* category links - desktop */}
                        <nav className="hidden md:flex items-center gap-1">
                            <button
                                onClick={() => handleCategoryClick('সব')}
                                className={`px-3 py-2 text-sm font-medium rounded-full transition-colors ${activeCategory === 'সব'
                                    ? 'bg-blue-500 text-blue-600'
                                    : 'text-slate-600 hover:bg-blue-600 hover:bg-slate-50'
                                    }`}
                            >
                                সব
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => handleCategoryClick(cat)}
                                    className={`px-3 py-2 text-sm font-medium rounded-full capitalize transition-colors ${activeCategory === cat
                                        ? 'bg-blue-500 text-blue-600'
                                        : 'text-slate-600 hover:bg-blue-600 hover:bg-slate-50'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </nav>

                        {/* search + cart */}
                        <div className="flex items-center gap-2">
                            <form
                                onSubmit={handleSearchSubmit}
                                className={`items-center overflow-hidden rounded-full border border-slate-200 transition-all duration-200 ${searchOpen ? 'flex w-40 sm:w-56 px-3' : 'hidden sm:flex sm:w-56 px-3'
                                    }`}
                            >
                                <Search size={16} className="text-slate-400 shrink-0" />
                                <input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    type="text"
                                    placeholder="প্রোডাক্ট খুঁজুন..."
                                    className="w-full bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-400"
                                />
                            </form>
                            <button
                                onClick={() => setSearchOpen((s) => !s)}
                                className="sm:hidden h-9 w-9 flex items-center justify-center rounded-full border border-slate-200 text-slate-500"
                                aria-label="Search"
                            >
                                <Search size={16} />
                            </button>
                            <button
                                className="relative h-9 w-9 flex items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:from-blue-600 hover:to-blue-700 transition-colors"
                                aria-label="Cart"
                            >
                                <ShoppingBag size={17} />
                            </button>
                        </div>
                    </div>

                    {/* category chips - mobile */}
                    <div className="md:hidden flex gap-2 overflow-x-auto pb-3 -mt-1 no-scrollbar">
                        {['সব', ...categories].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryClick(cat)}
                                className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full capitalize border transition-colors ${activeCategory === cat
                                    ? 'bg-blue-600 text-white bg-blue-600'
                                    : 'text-slate-600 border-slate-200'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {/* ---------------- MAIN TOGGLE AREA ---------------- */}
            <main className="flex-1">
                <AnimatePresence mode="wait">
                    {view === 'home' && (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                        >
                            {/* slider */}
                            {subWebData?.sliders?.length > 0 && !searchTerm && activeCategory === 'সব' && (
                                <SliderBanner sliders={subWebData.sliders} />
                            )}

                            {/* product grid */}
                            <section className="w-11/12 max-w-7xl mx-auto py-10">
                                <div className="flex items-end justify-between mb-6">
                                    <div>
                                        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                                            {searchTerm
                                                ? `"${searchTerm}" এর ফলাফল`
                                                : activeCategory === 'সব'
                                                    ? 'সকল প্রোডাক্ট'
                                                    : activeCategory}
                                        </h2>
                                        <p className="text-sm text-slate-400 mt-1">{filteredProducts.length}টি প্রোডাক্ট পাওয়া গেছে</p>
                                    </div>
                                </div>

                                {filteredProducts.length === 0 ? (
                                    <div className="py-20 text-center text-slate-400">
                                        <Package size={40} className="mx-auto mb-3 text-slate-300" />
                                        কোনো প্রোডাক্ট পাওয়া যায়নি
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                                        {filteredProducts.map((product) => (
                                            <ProductCard key={product.productId} product={product} onClick={() => openProduct(product)} />
                                        ))}
                                    </div>
                                )}
                            </section>
                        </motion.div>
                    )}

                    {view === 'details' && activeProduct && (
                        <motion.div
                            key="details"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ProductDetails
                                product={activeProduct}
                                activeImgIdx={activeImgIdx}
                                setActiveImgIdx={setActiveImgIdx}
                                qty={qty}
                                setQty={setQty}
                                onBack={goHome}
                                onCheckout={openCheckout}
                            />
                        </motion.div>
                    )}

                    {view === 'checkout' && activeProduct && (
                        <motion.div
                            key="checkout"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Checkout
                                product={activeProduct}
                                qty={qty}
                                deliveryForm={deliveryForm}
                                onChange={handleDeliveryChange}
                                onBack={backFromCheckout}
                                onSubmit={handleConfirmOrder}
                                confirmed={orderConfirmed}
                                onGoHome={goHome}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* ---------------- FOOTER ---------------- */}
            <Footer subWebData={subWebData} />
        </div>
    );
};

// ==================== Slider Banner ====================
const SliderBanner = ({ sliders }) => {
    const [idx, setIdx] = useState(0);
    const total = sliders.length;

    const next = () => setIdx((i) => (i + 1) % total);
    const prev = () => setIdx((i) => (i - 1 + total) % total);

    return (
        <div className="relative w-full aspect-[16/6] sm:aspect-[16/5] bg-slate-50 overflow-hidden">
            <AnimatePresence mode="wait">
                <motion.img
                    key={idx}
                    src={sliders[idx]?.image}
                    alt={`Slide ${idx + 1}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full object-cover"
                />
            </AnimatePresence>

            {total > 1 && (
                <>
                    <button
                        onClick={prev}
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 flex items-center justify-center shadow-sm text-slate-600 hover:bg-blue-600 transition-colors"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <button
                        onClick={next}
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 flex items-center justify-center shadow-sm text-slate-600 hover:bg-blue-600 transition-colors"
                        aria-label="Next slide"
                    >
                        <ChevronRight size={18} />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {sliders.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setIdx(i)}
                                className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-blue-500' : 'w-1.5 bg-white/80'
                                    }`}
                                aria-label={`Go to slide ${i + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

// ==================== Product Card ====================
const ProductCard = ({ product, onClick }) => {
    const sku = product?.sku?.[0] || {};
    const discount = discountOf(sku.sell_price, sku.original_price);

    return (
        <button
            onClick={onClick}
            className="group text-left bg-white rounded-xl border border-slate-100 overflow-hidden hover:shadow-md hover:border-slate-200 transition-all duration-200"
        >
            <div className="relative aspect-square bg-slate-50 overflow-hidden">
                <img
                    src={product.main_imgs?.[0]}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {discount > 0 && (
                    <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                        -{discount}%
                    </span>
                )}
            </div>
            <div className="p-2.5 sm:p-3">
                <p className="text-xs sm:text-sm text-slate-700 line-clamp-2 leading-snug min-h-[2.4em]">{product.title}</p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                    <span className="text-sm sm:text-base font-semibold text-blue-600">{currency(sku.sell_price)}</span>
                    {discount > 0 && (
                        <span className="text-[11px] text-slate-400 line-through">{currency(sku.original_price)}</span>
                    )}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-400">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    <span>{product.sell_count || 0} বিক্রি হয়েছে</span>
                </div>
            </div>
        </button>
    );
};

// ==================== Product Details ====================
const ProductDetails = ({ product, activeImgIdx, setActiveImgIdx, qty, setQty, onBack, onCheckout }) => {
    const sku = product?.sku?.[0] || {};
    const discount = discountOf(sku.sell_price, sku.original_price);
    const images = product.main_imgs?.length ? product.main_imgs : [''];

    return (
        <div className="w-11/12 max-w-7xl mx-auto py-6 sm:py-10">
            <button
                onClick={onBack}
                className="flex items-center gap-1 text-sm text-slate-500 hover:bg-blue-600 mb-6 transition-colors"
            >
                <ChevronLeft size={16} /> সকল প্রোডাক্টে ফিরে যান
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
                {/* image gallery */}
                <div>
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                        <img src={images[activeImgIdx]} alt={product.title} className="w-full h-full object-cover" />
                    </div>
                    {images.length > 1 && (
                        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
                            {images.map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveImgIdx(i)}
                                    className={`shrink-0 h-16 w-16 rounded-lg overflow-hidden border-2 transition-colors ${i === activeImgIdx ? 'text-blue-600' : 'border-transparent'
                                        }`}
                                >
                                    <img src={img} alt={`thumb-${i}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* info */}
                <div>
                    <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">{product.main_category}</p>
                    <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-1.5 leading-snug">{product.title}</h1>

                    <div className="flex items-center gap-3 mt-3 text-sm text-slate-400">
                        <span className="flex items-center gap-1">
                            <Star size={13} className="fill-amber-400 text-amber-400" /> {product.sell_count || 0} বিক্রি
                        </span>
                        {product.shop_info?.shop_name && <span>· {product.shop_info.shop_name}</span>}
                    </div>

                    <div className="flex items-baseline gap-2 mt-4">
                        <span className="text-2xl sm:text-3xl font-bold text-blue-600">{currency(sku.sell_price)}</span>
                        {discount > 0 && (
                            <>
                                <span className="text-base text-slate-400 line-through">{currency(sku.original_price)}</span>
                                <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">
                                    -{discount}%
                                </span>
                            </>
                        )}
                    </div>

                    <p className="text-sm text-slate-500 mt-1">স্টকে আছে: {sku.stock ?? 0} পিস</p>

                    {product.delivery_info && (
                        <div className="flex items-start gap-2 mt-4 text-sm text-slate-600 bg-slate-50 rounded-lg p-3">
                            <Truck size={16} className="mt-0.5 text-blue-600 shrink-0" />
                            <span>{product.delivery_info}</span>
                        </div>
                    )}

                    {/* quantity */}
                    <div className="flex items-center gap-4 mt-6">
                        <span className="text-sm text-slate-600">পরিমাণ</span>
                        <div className="flex items-center border border-slate-200 rounded-full">
                            <button
                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                className="h-9 w-9 flex items-center justify-center text-slate-500 hover:bg-blue-600"
                                aria-label="Decrease quantity"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-medium">{qty}</span>
                            <button
                                onClick={() => setQty((q) => Math.min(sku.stock || 99, q + 1))}
                                className="h-9 w-9 flex items-center justify-center text-slate-500 hover:bg-blue-600"
                                aria-label="Increase quantity"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>

                    {/* actions */}
                    <div className="flex gap-3 mt-6">
                        <button
                            onClick={onCheckout}
                            className="flex-1 bg-blue-600 hover:bg-blue-600 text-white font-medium rounded-full py-3 transition-colors"
                        >
                            এখনই কিনুন
                        </button>
                        <button className="flex-1 border border-blue-500/25 text-blue-600 hover:bg-blue-600 font-medium rounded-full py-3 transition-colors">
                            কার্টে যোগ করুন
                        </button>
                    </div>

                    {/* product props */}
                    {product.product_props?.length > 0 && (
                        <div className="mt-8">
                            <h3 className="text-sm font-semibold text-slate-800 mb-2">প্রোডাক্ট বিবরণ</h3>
                            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
                                {product.product_props.map((prop, i) => (
                                    <div key={i} className="flex text-sm">
                                        <span className="w-1/3 bg-slate-50 px-3 py-2 text-slate-500">{prop.name}</span>
                                        <span className="w-2/3 px-3 py-2 text-slate-700">{prop.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* comments */}
                    {product.allComments?.length > 0 && (
                        <div className="mt-8">
                            <h3 className="text-sm font-semibold text-slate-800 mb-3">ক্রেতাদের মন্তব্য</h3>
                            <div className="space-y-3">
                                {product.allComments.map((c, i) => (
                                    <div key={i} className="bg-slate-50 rounded-lg p-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-700">{c.name}</span>
                                            <span className="text-[11px] text-slate-400">
                                                {new Date(c.commentTimeAndDate).toLocaleDateString('bn-BD')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 mt-1">{c.comment}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==================== Checkout ====================
const Checkout = ({ product, qty, deliveryForm, onChange, onBack, onSubmit, confirmed, onGoHome }) => {
    const sku = product?.sku?.[0] || {};
    const total = (sku.sell_price || 0) * qty;

    if (confirmed) {
        return (
            <div className="w-11/12 max-w-lg mx-auto py-20 text-center">
                <CheckCircle2 size={52} className="mx-auto text-blue-600 mb-4" />
                <h2 className="text-xl font-semibold text-slate-900">অর্ডার সম্পন্ন হয়েছে</h2>
                <p className="text-sm text-slate-500 mt-2">
                    আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে। শীঘ্রই আমরা আপনার সাথে যোগাযোগ করব।
                </p>
                <button
                    onClick={onGoHome}
                    className="mt-6 bg-blue-600 hover:bg-blue-600 text-white font-medium rounded-full px-6 py-2.5 transition-colors"
                >
                    হোমে ফিরে যান
                </button>
            </div>
        );
    }

    return (
        <div className="w-11/12 max-w-4xl mx-auto py-6 sm:py-10">
            <button
                onClick={onBack}
                className="flex items-center gap-1 text-sm text-slate-500 hover:bg-blue-600 mb-6 transition-colors"
            >
                <ChevronLeft size={16} /> প্রোডাক্টে ফিরে যান
            </button>

            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-6">চেকআউট</h1>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* delivery form */}
                <form onSubmit={onSubmit} className="lg:col-span-3 space-y-4">
                    <h2 className="text-sm font-semibold text-slate-800">ডেলিভারি তথ্য</h2>

                    <Field label="পুরো নাম" required value={deliveryForm.name} onChange={onChange('name')} placeholder="আপনার নাম লিখুন" />
                    <Field label="মোবাইল নম্বর" required value={deliveryForm.phone} onChange={onChange('phone')} placeholder="01XXXXXXXXX" type="tel" />

                    <div className="grid grid-cols-2 gap-4">
                        <Field label="জেলা" required value={deliveryForm.district} onChange={onChange('district')} placeholder="যেমন: রাজশাহী" />
                        <Field label="থানা" required value={deliveryForm.thana} onChange={onChange('thana')} placeholder="যেমন: পবা" />
                    </div>

                    <Field
                        label="সম্পূর্ণ ঠিকানা"
                        required
                        as="textarea"
                        value={deliveryForm.address}
                        onChange={onChange('address')}
                        placeholder="বাসা/রোড/এলাকার বিস্তারিত ঠিকানা"
                    />

                    <Field
                        label="অর্ডার নোট (ঐচ্ছিক)"
                        as="textarea"
                        value={deliveryForm.note}
                        onChange={onChange('note')}
                        placeholder="কোনো বিশেষ নির্দেশনা থাকলে লিখুন"
                    />

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-600 text-white font-medium rounded-full py-3 mt-2 transition-colors"
                    >
                        অর্ডার নিশ্চিত করুন
                    </button>
                </form>

                {/* order summary */}
                <div className="lg:col-span-2">
                    <div className="bg-slate-50 rounded-xl p-4 sm:p-5 sticky top-24">
                        <h2 className="text-sm font-semibold text-slate-800 mb-4">অর্ডার সামারি</h2>
                        <div className="flex gap-3">
                            <div className="h-16 w-16 rounded-lg overflow-hidden bg-white border border-slate-100 shrink-0">
                                <img src={product.main_imgs?.[0]} alt={product.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-slate-700 line-clamp-2 leading-snug">{product.title}</p>
                                <p className="text-xs text-slate-400 mt-1">পরিমাণ: {qty}</p>
                            </div>
                        </div>

                        <div className="border-t border-slate-200 mt-4 pt-4 space-y-2 text-sm">
                            <div className="flex justify-between text-slate-500">
                                <span>সাবটোটাল</span>
                                <span>{currency(sku.sell_price * qty)}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>ডেলিভারি চার্জ</span>
                                <span>নির্ধারণ হবে</span>
                            </div>
                            <div className="flex justify-between text-base font-semibold text-slate-900 pt-2 border-t border-slate-200">
                                <span>মোট</span>
                                <span className="text-blue-600">{currency(total)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Field = ({ label, required, as = 'input', type = 'text', value, onChange, placeholder }) => {
    const baseClasses =
        'w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:border-blue-500 transition-colors';
    return (
        <label className="block">
            <span className="text-xs font-medium text-slate-500 mb-1.5 block">
                {label} {required && <span className="text-rose-500">*</span>}
            </span>
            {as === 'textarea' ? (
                <textarea required={required} value={value} onChange={onChange} placeholder={placeholder} rows={3} className={baseClasses} />
            ) : (
                <input required={required} type={type} value={value} onChange={onChange} placeholder={placeholder} className={baseClasses} />
            )}
        </label>
    );
};

// ==================== Footer ====================
const Footer = ({ subWebData }) => {
    const social = subWebData?.socialMedia || {};
    const contact = subWebData?.contactData || {};

    const socialLinks = [
        { key: 'facebook', icon: Facebook, url: social.facebook },
        { key: 'instagram', icon: Instagram, url: social.instagram },
        { key: 'twitter', icon: Twitter, url: social.twitter },
        { key: 'linkedin', icon: Linkedin, url: social.linkedin },
        { key: 'youtube', icon: Youtube, url: social.youtube },
    ].filter((s) => s.url);

    return (
        <footer className="border-t border-slate-100 bg-slate-50/60 mt-auto">
            <div className="w-11/12 max-w-7xl mx-auto py-10 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-2">
                    <img src={subWebData?.footerLogo || subWebData?.logo} alt="Logo" className="h-9 w-auto object-contain mb-3" />
                    <p className="text-sm text-slate-500 leading-relaxed max-w-md whitespace-pre-line">{subWebData?.footerText}</p>
                    {socialLinks.length > 0 && (
                        <div className="flex gap-2.5 mt-4">
                            {socialLinks.map(({ key, icon: Icon, url }) => (
                                <a
                                    key={key}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-9 w-9 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:from-blue-600 hover:to-blue-700 transition-colors"
                                >
                                    <Icon size={15} />
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-3">যোগাযোগ</h3>
                    <ul className="space-y-2.5 text-sm text-slate-500">
                        {contact.phone && (
                            <li className="flex items-center gap-2">
                                <Phone size={14} className="text-blue-600 shrink-0" /> {contact.phone}
                            </li>
                        )}
                        {contact.supportEmail && (
                            <li className="flex items-center gap-2">
                                <Mail size={14} className="text-blue-600 shrink-0" /> {contact.supportEmail}
                            </li>
                        )}
                        {contact.address && (
                            <li className="flex items-start gap-2">
                                <MapPin size={14} className="text-blue-600 shrink-0 mt-0.5" /> {contact.address}
                            </li>
                        )}
                    </ul>
                </div>

                <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-3">সংক্ষিপ্ত তথ্য</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{contact.pageDescription}</p>
                </div>
            </div>

            <div className="border-t border-slate-100 py-4">
                <p className="text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} {subWebData?.email}. সর্বস্বত্ব সংরক্ষিত।
                </p>
            </div>
        </footer>
    );
};

export default SubWeb;