import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
    FiSearch, FiPlus, FiTrash2, FiRefreshCw,
    FiPackage, FiChevronLeft, FiChevronRight,
    FiCheckCircle, FiX, FiShoppingBag, FiAlertTriangle
} from 'react-icons/fi';
import { MdStorefront } from 'react-icons/md';
import { useAuth } from '../NewResellar/Context/MyContext';

const LIMIT = 20;

/* ─────────────────────────────────────────────
   Helper — normalize any _id shape to string
───────────────────────────────────────────── */
const toStr = (id) => {
    if (!id) return '';
    if (typeof id === 'string') return id;
    if (typeof id === 'object' && id.$oid) return id.$oid;
    return String(id);
};

/* ─────────────────────────────────────────────
   Skeleton Row
───────────────────────────────────────────── */
const SkeletonRow = () => (
    <tr className="border-b border-gray-50">
        {[40, 220, 90, 90, 70, 90].map((w, i) => (
            <td key={i} className="px-4 py-3.5">
                <div
                    className="rounded-md animate-pulse bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100"
                    style={{ height: i === 0 ? 44 : 12, width: i === 0 ? 44 : w, borderRadius: i === 0 ? 12 : 6 }}
                />
            </td>
        ))}
    </tr>
);

/* ─────────────────────────────────────────────
   Add Confirm Modal
───────────────────────────────────────────── */
const ConfirmModal = ({ open, product, onConfirm, onCancel, adding }) => {
    const price = product?.sku_price_scale || (product?.sku?.[0]?.sell_price ? `৳${product.sku[0].sell_price}` : '—');
    const img = product?.main_imgs?.[0];
    const name = product?.title || 'Product';

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(5px)' }}
                    onClick={onCancel}
                >
                    <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 16 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.88, opacity: 0, y: 16 }}
                        transition={{ type: 'spring', damping: 22, stiffness: 320 }}
                        onClick={e => e.stopPropagation()}
                        className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl"
                    >
                        <div className="w-14 h-14 rounded-2xl text-blue-600 border border-blue-500/25 flex items-center justify-center mb-5">
                            <MdStorefront className="text-blue-600 text-2xl" />
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-1.5">Add to your sub-web?</h3>
                        <p className="text-sm text-gray-400 mb-5 leading-relaxed">
                            This product will appear on your sub-website storefront for customers to order.
                        </p>

                        {product && (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 mb-6">
                                {img ? (
                                    <img src={img} alt={name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-gray-100" />
                                ) : (
                                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                                        <FiPackage className="text-gray-300 text-lg" />
                                    </div>
                                )}
                                <div className="overflow-hidden">
                                    <p className="text-sm font-semibold text-gray-800 truncate leading-tight">{name}</p>
                                    <p className="text-xs text-blue-600 font-bold mt-0.5">{price}</p>
                                    {product.main_category && (
                                        <p className="text-xs text-gray-400 mt-0.5">{product.main_category}{product.sub_category ? ` · ${product.sub_category}` : ''}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {product?.sku?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-5">
                                {product.sku.map((s, i) => (
                                    <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                                        {s.name} · ৳{s.sell_price}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="flex gap-2.5">
                            <button onClick={onCancel}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer">
                                Cancel
                            </button>
                            <button onClick={onConfirm} disabled={adding}
                                className={`flex-[2] py-2.5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-0
                                    ${adding ? 'bg-gray-300 cursor-not-allowed' : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/20'}`}>
                                {adding
                                    ? <><span className="animate-spin inline-block text-base">↻</span> Adding…</>
                                    : <><FiPlus size={13} /> Add to Sub-Web</>}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

/* ─────────────────────────────────────────────
   ✅ NEW — Remove Confirm Modal
───────────────────────────────────────────── */
const RemoveConfirmModal = ({ open, subProduct, onConfirm, onCancel, removing }) => {
    const product = subProduct?.product || subProduct;
    const img = product?.main_imgs?.[0];
    const name = product?.title || 'Product';

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(5px)' }}
                    onClick={onCancel}
                >
                    <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 16 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.88, opacity: 0, y: 16 }}
                        transition={{ type: 'spring', damping: 22, stiffness: 320 }}
                        onClick={e => e.stopPropagation()}
                        className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl"
                    >
                        {/* Icon */}
                        <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mb-5">
                            <FiAlertTriangle className="text-red-500 text-2xl" />
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-1.5">Remove from sub-web?</h3>
                        <p className="text-sm text-gray-400 mb-5 leading-relaxed">
                            This product will be <span className="text-red-500 font-semibold">removed</span> from your sub-website storefront. Customers will no longer see it.
                        </p>

                        {/* Product preview */}
                        {product && (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50/60 border border-red-100 mb-6">
                                {img ? (
                                    <img src={img} alt={name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-red-100" />
                                ) : (
                                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                                        <FiPackage className="text-gray-300 text-lg" />
                                    </div>
                                )}
                                <div className="overflow-hidden">
                                    <p className="text-sm font-semibold text-gray-800 truncate leading-tight">{name}</p>
                                    {product.main_category && (
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {product.main_category}{product.sub_category ? ` · ${product.sub_category}` : ''}
                                        </p>
                                    )}
                                    <p className="text-xs text-red-400 font-semibold mt-0.5">Will be unpublished</p>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2.5">
                            <button onClick={onCancel}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer">
                                Cancel
                            </button>
                            <button onClick={onConfirm} disabled={removing}
                                className={`flex-[2] py-2.5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-0
                                    ${removing
                                        ? 'bg-gray-300 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-red-500 to-red-400 hover:from-red-600 hover:to-red-500 shadow-lg shadow-red-100'}`}>
                                {removing
                                    ? <><span className="animate-spin inline-block text-base">↻</span> Removing…</>
                                    : <><FiTrash2 size={13} /> Yes, Remove</>}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
const SubProduct = () => {
    const baseUrl = import.meta.env.VITE_BASE_URL;
    const { currentUser, currentUserLoading } = useAuth();
    const email = currentUser?.email;

    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pageNumber, setPageNumber] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const [subWebProducts, setSubWebProducts] = useState([]);
    const [subWebLoading, setSubWebLoading] = useState(false);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [confirmModal, setConfirmModal] = useState({ open: false, product: null });
    const [adding, setAdding] = useState(false);

    // ✅ Remove modal state
    const [removeModal, setRemoveModal] = useState({ open: false, subProduct: null });
    const [removing, setRemoving] = useState(false);

    const [activeTab, setActiveTab] = useState('all');
    const searchTimer = useRef(null);

    /* ── Debounce search ── */
    useEffect(() => {
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => {
            setDebouncedSearch(search);
            setPageNumber(1);
        }, 350);
        return () => clearTimeout(searchTimer.current);
    }, [search]);

    /* ── Fetch all products ── */
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page: pageNumber, limit: LIMIT };
            if (debouncedSearch) params.search = debouncedSearch;
            const res = await axios.get(`${baseUrl}/product`, { params });
            const products = res.data?.products || res.data || [];
            const total = res.data?.total ?? products.length;
            setAllProducts(products);
            setTotalCount(total);
            setTotalPages(Math.max(1, Math.ceil(total / LIMIT)));
        } catch {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    }, [pageNumber, debouncedSearch, baseUrl]);

    /* ── Fetch sub-web products ── */
    const fetchSubWebProducts = useCallback(async () => {
        if (!email) return;
        setSubWebLoading(true);
        try {
            const res = await axios.get(`${baseUrl}/subdomain_website_data/${email}`);
            setSubWebProducts(res.data?.products || []);
        } catch {
            toast.error('Failed to load sub-web products');
        } finally {
            setSubWebLoading(false);
        }
    }, [email, baseUrl]);

    useEffect(() => {
        if (!currentUserLoading && email) {
            fetchProducts();
            fetchSubWebProducts();
        }
    }, [fetchProducts, fetchSubWebProducts, currentUserLoading, email]);

    /* ── ✅ FIXED: isAdded — robust string comparison ── */
    const isAdded = (productId) => {
        const pidStr = toStr(productId);
        return subWebProducts.some(sp => toStr(sp?.productId) === pidStr);
    };

    /* ── Add product ── */
    const handleAdd = async () => {
        const product = confirmModal.product;
        if (!product || !email) return;
        const { _id, ...rest } = product;
        setAdding(true);
        try {
            const finalData = { sub_web_owner: email, ...rest, productId: toStr(_id) };
            await axios.patch(`${baseUrl}/sub_domain_web_product_management`, finalData);
            toast.success('Product added to sub-web!');
            setConfirmModal({ open: false, product: null });
            await fetchSubWebProducts();
        } catch {
            toast.error('Failed to add product');
        } finally {
            setAdding(false);
        }
    };

    /* ── ✅ FIXED: Remove product — now with modal + proper setRemoving ── */
    const handleRemoveConfirm = async () => {
        const sp = removeModal.subProduct;
        if (!sp) return;

        const productId = toStr(sp?.productId);
        const ownerEmail = sp?.sub_web_owner || email;

        setRemoving(true);
        try {
            await axios.patch(`${baseUrl}/subdomain_product_remove`, { productId, email: ownerEmail });
            toast.success('Product removed from sub-web');
            setRemoveModal({ open: false, subProduct: null });
            await fetchSubWebProducts();
        } catch {
            toast.error('Failed to remove product');
        } finally {
            setRemoving(false);
        }
    };

    const filteredSubProducts = subWebProducts.filter(p =>
        (p?.product?.title || '').toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    /* ── Pagination page numbers ── */
    const getPageNums = () => {
        if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
        if (pageNumber <= 3) return [1, 2, 3, 4, 5];
        if (pageNumber >= totalPages - 2) return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        return [pageNumber - 2, pageNumber - 1, pageNumber, pageNumber + 1, pageNumber + 2];
    };

    if (currentUserLoading) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-gray-100 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-400 font-medium">Loading…</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}>
            <Toaster position="top-right" toastOptions={{
                duration: 3000,
                style: { borderRadius: 12, fontSize: 13, fontWeight: 500 },
                success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
                error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20">

                {/* ─── Page Header ─── */}
                <div className="flex items-start justify-between flex-wrap gap-3 mb-7">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="w-9 h-9 rounded-xl text-blue-600 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
                                <FiShoppingBag className="text-blue-600 text-base" />
                            </div>
                            <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Product Management</h1>
                        </div>
                        <p className="text-sm text-gray-400 ml-12">
                            Pick products to publish on your sub-website storefront
                        </p>
                    </div>
                    <button
                        onClick={() => { fetchProducts(); fetchSubWebProducts(); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:from-blue-600 hover:to-blue-700 transition-all cursor-pointer"
                    >
                        <FiRefreshCw size={13} className={(loading || subWebLoading) ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* ─── Stats ─── */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                    {[
                        { label: 'Total Products', value: totalCount, colorText: 'text-indigo-600', colorBg: 'bg-indigo-50', colorBorder: 'border-indigo-100' },
                        { label: 'On Sub-Web', value: subWebProducts.length, colorText: 'text-blue-600', colorBg: 'text-blue-600', colorBorder: 'text-blue-600' },
                        { label: 'Page', value: `${pageNumber} / ${totalPages}`, colorText: 'text-amber-600', colorBg: 'bg-amber-50', colorBorder: 'border-amber-100' },
                    ].map(({ label, value, colorText, colorBg, colorBorder }) => (
                        <motion.div key={label}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            className={`${colorBg} border ${colorBorder} rounded-2xl px-5 py-4`}
                        >
                            <p className={`text-2xl font-black ${colorText} tracking-tight`}>{value}</p>
                            <p className="text-xs text-gray-500 font-medium mt-0.5">{label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* ─── Tabs + Search ─── */}
                <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                    <div className="flex bg-gray-50 border border-gray-200 rounded-xl p-1 gap-1">
                        {[
                            { key: 'all', label: 'All Products', count: totalCount },
                            { key: 'added', label: 'On Sub-Web', count: subWebProducts.length },
                        ].map(({ key, label, count }) => (
                            <button key={key}
                                onClick={() => setActiveTab(key)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer
                                    ${activeTab === key
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700 bg-transparent border-0'}`}
                            >
                                {label}
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                                    ${activeTab === key ? 'bg-blue-500 text-blue-600' : 'bg-gray-200 text-gray-500'}`}>
                                    {count}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search products…"
                            className="w-full pl-9 pr-8 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 bg-gray-50 outline-none focus:border-blue-500 focus:bg-white transition-all"
                        />
                        {search && (
                            <button onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer bg-transparent border-0">
                                <FiX size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* ─── Table Card ─── */}
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">

                    {/* ══ ALL PRODUCTS TAB ══ */}
                    {activeTab === 'all' && (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full" style={{ minWidth: 780 }}>
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            {['#', 'Product', 'Category', 'Price Range', 'SKU / Stock', 'Action'].map((h, i) => (
                                                <th key={h}
                                                    className={`px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap ${i === 5 ? 'text-center' : 'text-left'}`}>
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading
                                            ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                                            : allProducts.length === 0
                                                ? (
                                                    <tr>
                                                        <td colSpan={6} className="py-16 text-center">
                                                            <FiPackage className="text-5xl text-gray-100 mx-auto mb-3" />
                                                            <p className="text-sm font-semibold text-gray-400">No products found</p>
                                                            {search && <p className="text-xs text-gray-300 mt-1">Try a different search term</p>}
                                                        </td>
                                                    </tr>
                                                )
                                                : allProducts.map((product, idx) => {
                                                    // ✅ Normalize _id properly
                                                    const pid = toStr(product._id?.$oid || product._id || product.id);
                                                    const added = isAdded(pid);
                                                    const img = product.main_imgs?.[0];
                                                    const totalStock = product.sku?.reduce((s, v) => s + (v.stock || 0), 0) ?? 0;
                                                    const skuCount = product.sku?.length || 0;

                                                    return (
                                                        <motion.tr
                                                            key={pid || idx}
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            transition={{ delay: Math.min(idx * 0.025, 0.3) }}
                                                            className={`border-b border-gray-50 transition-colors
                                                                ${added ? 'text-blue-600' : 'hover:bg-gray-50/80'}`}
                                                        >
                                                            <td className="px-4 py-3.5 text-xs text-gray-300 font-mono font-bold w-8">
                                                                {(pageNumber - 1) * LIMIT + idx + 1}
                                                            </td>

                                                            <td className="px-4 py-3.5">
                                                                <div className="flex items-center gap-3">
                                                                    {img ? (
                                                                        <img src={img} alt={product.title}
                                                                            className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-gray-100 shadow-sm" />
                                                                    ) : (
                                                                        <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0">
                                                                            <FiPackage className="text-gray-300 text-lg" />
                                                                        </div>
                                                                    )}
                                                                    <div className="overflow-hidden">
                                                                        <p className="text-sm font-semibold text-gray-800 leading-tight truncate max-w-[200px]"
                                                                            title={product.title}>
                                                                            {product.title}
                                                                        </p>
                                                                        {product.shop_info?.shop_name && (
                                                                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                                                                                {product.shop_info.shop_logo && (
                                                                                    <img src={product.shop_info.shop_logo}
                                                                                        className="w-3.5 h-3.5 rounded-full object-cover border border-gray-200" />
                                                                                )}
                                                                                {product.shop_info.shop_name}
                                                                            </p>
                                                                        )}
                                                                        {product.sell_count > 0 && (
                                                                            <p className="text-xs text-gray-300 mt-0.5">{product.sell_count} sold</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </td>

                                                            <td className="px-4 py-3.5">
                                                                <p className="text-xs font-semibold text-gray-700 whitespace-nowrap">{product.main_category || '—'}</p>
                                                                {product.sub_category && (
                                                                    <p className="text-xs text-gray-400 mt-0.5">{product.sub_category}</p>
                                                                )}
                                                            </td>

                                                            <td className="px-4 py-3.5">
                                                                <p className="text-sm font-bold text-blue-600 whitespace-nowrap">
                                                                    {product.sku_price_scale || '—'}
                                                                </p>
                                                                {product.sku_price_scale_original && (
                                                                    <p className="text-xs text-gray-300 line-through mt-0.5">
                                                                        {product.sku_price_scale_original}
                                                                    </p>
                                                                )}
                                                            </td>

                                                            <td className="px-4 py-3.5">
                                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-100 rounded-full px-2.5 py-1">
                                                                    {skuCount} variant{skuCount !== 1 ? 's' : ''}
                                                                </span>
                                                                <p className="text-xs text-gray-400 mt-1.5">
                                                                    Stock: <span className={`font-bold ${totalStock > 0 ? 'text-blue-600' : 'text-red-400'}`}>
                                                                        {totalStock}
                                                                    </span>
                                                                </p>
                                                            </td>

                                                            {/* ✅ Action — perfect Added / Add button */}
                                                            <td className="px-4 py-3.5 text-center">
                                                                {added ? (
                                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-blue-600 text-blue-600 text-xs font-bold border border-blue-500/25 whitespace-nowrap select-none">
                                                                        <FiCheckCircle size={11} /> Added
                                                                    </span>
                                                                ) : (
                                                                    <motion.button
                                                                        whileHover={{ scale: 1.05 }}
                                                                        whileTap={{ scale: 0.94 }}
                                                                        onClick={() => setConfirmModal({ open: true, product })}
                                                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition-all cursor-pointer border-0 whitespace-nowrap"
                                                                    >
                                                                        <FiPlus size={11} /> Add to Sub-Web
                                                                    </motion.button>
                                                                )}
                                                            </td>
                                                        </motion.tr>
                                                    );
                                                })
                                        }
                                    </tbody>
                                </table>
                            </div>

                            {/* ─── Pagination ─── */}
                            {!loading && totalPages > 1 && (
                                <div className="flex items-center justify-between flex-wrap gap-3 px-5 py-4 border-t border-gray-100">
                                    <p className="text-xs text-gray-400">
                                        Showing{' '}
                                        <strong className="text-gray-700">
                                            {Math.min((pageNumber - 1) * LIMIT + 1, totalCount)}–{Math.min(pageNumber * LIMIT, totalCount)}
                                        </strong>{' '}
                                        of <strong className="text-gray-700">{totalCount}</strong> products
                                    </p>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                                            disabled={pageNumber === 1}
                                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:from-blue-600 hover:to-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                                        >
                                            <FiChevronLeft size={14} />
                                        </button>

                                        {getPageNums().map(p => (
                                            <button key={p}
                                                onClick={() => setPageNumber(p)}
                                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer
                                                    ${p === pageNumber
                                                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-500/20 border-0'
                                                        : 'border border-gray-200 bg-white text-gray-600 hover:from-blue-600 hover:to-blue-700'}`}
                                            >{p}</button>
                                        ))}

                                        <button
                                            onClick={() => setPageNumber(p => Math.min(totalPages, p + 1))}
                                            disabled={pageNumber === totalPages}
                                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:from-blue-600 hover:to-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                                        >
                                            <FiChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* ══ SUB-WEB PRODUCTS TAB ══ */}
                    {activeTab === 'added' && (
                        <div className="overflow-x-auto">
                            <table className="w-full" style={{ minWidth: 640 }}>
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        {['#', 'Product', 'Category', 'Price Range', 'Total Stock', 'Remove'].map((h, i) => (
                                            <th key={h}
                                                className={`px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-widest ${i === 5 ? 'text-center' : 'text-left'}`}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {subWebLoading
                                        ? Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
                                        : filteredSubProducts.length === 0
                                            ? (
                                                <tr>
                                                    <td colSpan={6} className="py-16 text-center">
                                                        <MdStorefront className="text-5xl text-gray-100 mx-auto mb-3" />
                                                        <p className="text-sm font-semibold text-gray-400">
                                                            {search ? 'No matching products' : 'No products on sub-web yet'}
                                                        </p>
                                                        {!search && (
                                                            <p className="text-xs text-gray-300 mt-1.5">
                                                                Go to "All Products" and click{' '}
                                                                <strong className="text-blue-600">Add to Sub-Web</strong>
                                                            </p>
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                            : filteredSubProducts.map((sp, idx) => {
                                                const product = sp?.product || sp;
                                                const spId = toStr(sp?.productId);
                                                // ✅ isRemoving — check against modal state
                                                const isRemoving = removeModal.open && toStr(removeModal.subProduct?.productId) === spId && removing;
                                                const img = product?.main_imgs?.[0];
                                                const name = product?.title || 'Product';
                                                const totalStock = product?.sku?.reduce((s, v) => s + (v.stock || 0), 0) ?? 0;

                                                return (
                                                    <motion.tr
                                                        key={spId || idx}
                                                        initial={{ opacity: 0, x: -8 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 8 }}
                                                        transition={{ delay: idx * 0.04 }}
                                                        className={`border-b border-gray-50 hover:bg-gray-50/60 transition-all ${isRemoving ? 'opacity-40' : ''}`}
                                                    >
                                                        <td className="px-4 py-3.5 text-xs text-gray-300 font-mono font-bold">{idx + 1}</td>

                                                        <td className="px-4 py-3.5">
                                                            <div className="flex items-center gap-3">
                                                                {img ? (
                                                                    <img src={img} alt={name}
                                                                        className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-gray-100" />
                                                                ) : (
                                                                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                                                                        <FiPackage className="text-gray-300 text-lg" />
                                                                    </div>
                                                                )}
                                                                <div className="overflow-hidden">
                                                                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[200px]" title={name}>{name}</p>
                                                                    {product?.sell_count > 0 && (
                                                                        <p className="text-xs text-gray-300 mt-0.5">{product.sell_count} sold</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-4 py-3.5">
                                                            <p className="text-xs font-semibold text-gray-700 whitespace-nowrap">{product?.main_category || '—'}</p>
                                                            {product?.sub_category && <p className="text-xs text-gray-400 mt-0.5">{product.sub_category}</p>}
                                                        </td>

                                                        <td className="px-4 py-3.5">
                                                            <p className="text-sm font-bold text-blue-600 whitespace-nowrap">{product?.sku_price_scale || '—'}</p>
                                                        </td>

                                                        <td className="px-4 py-3.5">
                                                            <span className={`text-sm font-bold ${totalStock > 0 ? 'text-blue-600' : 'text-red-400'}`}>
                                                                {totalStock}
                                                            </span>
                                                        </td>

                                                        {/* ✅ Remove button — opens modal */}
                                                        <td className="px-4 py-3.5 text-center">
                                                            <motion.button
                                                                whileHover={{ scale: isRemoving ? 1 : 1.05 }}
                                                                whileTap={{ scale: isRemoving ? 1 : 0.94 }}
                                                                onClick={() => setRemoveModal({ open: true, subProduct: sp })}
                                                                disabled={isRemoving}
                                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer
                                                                    ${isRemoving
                                                                        ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed'
                                                                        : 'bg-red-50 text-red-500 border-red-100 hover:bg-red-100 hover:text-red-600'}`}
                                                            >
                                                                <FiTrash2 size={11} /> Remove
                                                            </motion.button>
                                                        </td>
                                                    </motion.tr>
                                                );
                                            })
                                    }
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {activeTab === 'all' && !loading && allProducts.length > 0 && (
                    <p className="text-center text-xs text-gray-300 mt-4">
                        Rows highlighted in{' '}
                        <span className="text-blue-600 font-semibold">green</span>{' '}
                        are already published on your sub-web
                    </p>
                )}
            </div>

            {/* ─── Add Confirm Modal ─── */}
            <ConfirmModal
                open={confirmModal.open}
                product={confirmModal.product}
                onConfirm={handleAdd}
                onCancel={() => setConfirmModal({ open: false, product: null })}
                adding={adding}
            />

            {/* ─── ✅ Remove Confirm Modal ─── */}
            <RemoveConfirmModal
                open={removeModal.open}
                subProduct={removeModal.subProduct}
                onConfirm={handleRemoveConfirm}
                onCancel={() => !removing && setRemoveModal({ open: false, subProduct: null })}
                removing={removing}
            />
        </div>
    );
};

export default SubProduct;