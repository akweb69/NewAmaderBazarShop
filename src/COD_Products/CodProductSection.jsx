import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useCodProducts from '../NewResellar/Hooks/useCodProducts';
import CodProductCard from './CodProductCard';

const SORT_OPTIONS = [
    { value: 'default', label: 'Default' },
    { value: 'price_asc', label: 'Price: Low → High' },
    { value: 'price_desc', label: 'Price: High → Low' },
    { value: 'name_asc', label: 'Name: A → Z' },
];

// Skeleton Card
const SkeletonCard = () => (
    <div className="bg-white rounded-2xl overflow-hidden animate-pulse"
        style={{ border: '1px solid rgba(37,99,235,0.1)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div className="bg-blue-50" style={{ aspectRatio: '4/3' }} />
        <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-100 rounded-full w-3/4" />
            <div className="h-3 bg-gray-100 rounded-full w-full" />
            <div className="h-3 bg-gray-100 rounded-full w-2/3" />
            <div className="flex gap-2 pt-1">
                <div className="h-6 bg-blue-50 rounded-full w-12" />
                <div className="h-6 bg-blue-50 rounded-full w-10" />
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <div className="h-6 bg-blue-100 rounded-full w-20" />
                <div className="h-8 bg-blue-100 rounded-xl w-16" />
            </div>
        </div>
    </div>
);

const CodProductSection = () => {
    const { codProducts, cod_product_loading } = useCodProducts();
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('default');
    const [activeFilter, setActiveFilter] = useState('all');

    // Derive stock filter tabs from data
    const tabs = useMemo(() => {
        const inStock = codProducts?.filter(p => p.stock > 0).length || 0;
        const outStock = codProducts?.filter(p => p.stock <= 0).length || 0;
        return [
            { key: 'all', label: 'All', count: codProducts?.length || 0 },
            { key: 'in_stock', label: 'In Stock', count: inStock },
            { key: 'out_stock', label: 'Out of Stock', count: outStock },
        ];
    }, [codProducts]);

    const filtered = useMemo(() => {
        if (!codProducts) return [];
        let result = [...codProducts];

        // Filter by tab
        if (activeFilter === 'in_stock') result = result.filter(p => p.stock > 0);
        if (activeFilter === 'out_stock') result = result.filter(p => p.stock <= 0);

        // Search
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(p =>
                p.title?.toLowerCase().includes(q) ||
                p.description?.toLowerCase().includes(q)
            );
        }

        // Sort
        if (sort === 'price_asc') result.sort((a, b) => (a.price || 0) - (b.price || 0));
        if (sort === 'price_desc') result.sort((a, b) => (b.price || 0) - (a.price || 0));
        if (sort === 'name_asc') result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));

        return result;
    }, [codProducts, search, sort, activeFilter]);

    return (
        <section className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ background: '#fff' }}>
            {/* Google Font */}
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>

            <div className="w-full">

                {/* ── Header ── */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-12"
                >
                    {/* Eyebrow */}
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4"
                        style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)' }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-xs font-semibold text-blue-700 uppercase tracking-widest">
                            Cash On Delivery
                        </span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3"
                        style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.02em' }}>
                        COD Products
                    </h2>
                    <p className="text-gray-500 text-base max-w-xl mx-auto" style={{ fontFamily: "'Lato', sans-serif" }}>
                        Order now, pay when delivered. No advance payment required.
                    </p>

                    {/* Decorative line */}
                    <div className="flex items-center justify-center gap-3 mt-6">
                        <div className="h-px w-16 bg-blue-200" />
                        <div className="w-2 h-2 rounded-full bg-blue-400" />
                        <div className="h-px w-16 bg-blue-200" />
                    </div>
                </motion.div>

                {/* ── Controls ── */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    className="flex flex-col sm:flex-row gap-4 mb-8 items-start sm:items-center justify-between"
                >
                    {/* Filter tabs */}
                    <div className="flex w-full sm:w-auto overflow-x-auto hide-scrollbar whitespace-nowrap bg-white rounded-xl p-1 gap-1"
                        style={{ border: '1px solid rgba(37,99,235,0.15)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveFilter(tab.key)}
                                className={`relative flex-shrink-0 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200
                                    ${activeFilter === tab.key
                                        ? 'text-white'
                                        : 'text-gray-500 hover:text-blue-700'}`}
                                style={activeFilter === tab.key ? {
                                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                                    boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
                                } : {}}
                            >
                                {tab.label}
                                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full
                                    ${activeFilter === tab.key ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Search + Sort */}
                    <div className="flex gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-9 py-2 text-sm text-gray-700 rounded-xl bg-white outline-none transition-all placeholder-gray-400"
                                style={{ border: '1px solid rgba(37,99,235,0.2)', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
                                onFocus={e => e.target.style.borderColor = 'rgba(37,99,235,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(37,99,235,0.2)'}
                            />
                            {search && (
                                <button onClick={() => setSearch('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        <select
                            value={sort}
                            onChange={e => setSort(e.target.value)}
                            className="px-3 py-2 text-sm text-gray-700 rounded-xl bg-white outline-none cursor-pointer"
                            style={{ border: '1px solid rgba(37,99,235,0.2)', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
                        >
                            {SORT_OPTIONS.map(o => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                    </div>
                </motion.div>

                {/* ── Result count ── */}
                {!cod_product_loading && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm text-gray-400 mb-5"
                        style={{ fontFamily: "'Lato', sans-serif" }}
                    >
                        Showing <span className="font-semibold text-blue-700">{filtered.length}</span> product{filtered.length !== 1 ? 's' : ''}
                        {search && <span> for "<span className="text-gray-700">{search}</span>"</span>}
                    </motion.p>
                )}

                {/* ── Grid ── */}
                {cod_product_loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-28 gap-4"
                    >
                        <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                            <svg className="w-9 h-9 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                        </div>
                        <div className="text-center">
                            <p className="text-gray-700 font-semibold text-lg" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                {search ? 'No products found' : 'No COD products yet'}
                            </p>
                            <p className="text-gray-400 text-sm mt-1">
                                {search ? `Try a different search term` : 'Check back soon!'}
                            </p>
                        </div>
                        {search && (
                            <button onClick={() => setSearch('')}
                                className="px-5 py-2 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-all">
                                Clear Search
                            </button>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                        initial="hidden"
                        animate="visible"
                        variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
                    >
                        <AnimatePresence>
                            {filtered.map(product => (
                                <motion.div
                                    key={product._id}
                                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    layout
                                >
                                    <CodProductCard cod_product={product} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </section>
    );
};

export default CodProductSection;