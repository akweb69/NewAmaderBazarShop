import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const CodProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const base_url = import.meta.env.VITE_BASE_URL;

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [activeImage, setActiveImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [imageZoomed, setImageZoomed] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            setError(false);
            try {
                const res = await axios.get(`${base_url}/cod-product/${id}`);
                if (!res.data) throw new Error('Not found');
                setProduct(res.data);
                if (res.data.sizes?.length > 0) setSelectedSize(res.data.sizes[0]);
                if (res.data.colors?.length > 0) setSelectedColor(res.data.colors[0]);
            } catch {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetch();
    }, [id, base_url]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fdf9' }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-2xl border-2 border-green-200 border-t-green-600 animate-spin" />
                <p className="text-green-700 text-sm font-medium" style={{ fontFamily: "'Outfit', sans-serif" }}>Loading product...</p>
            </div>
        </div>
    );

    if (error || !product) return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-5" style={{ background: '#f8fdf9' }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>
            <div className="w-20 h-20 rounded-3xl bg-red-50 flex items-center justify-center">
                <svg className="w-9 h-9 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <div className="text-center">
                <p className="text-gray-800 font-bold text-xl" style={{ fontFamily: "'Outfit', sans-serif" }}>Product not found</p>
                <p className="text-gray-400 text-sm mt-1">This product may have been removed or doesn't exist.</p>
            </div>
            <button onClick={() => navigate(-1)}
                className="px-6 py-2.5 text-sm font-semibold text-white rounded-xl"
                style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                ← Go Back
            </button>
        </div>
    );

    const {
        title, description, price, originalPrice, stock, thumbnail,
        detailsImages = [], specifications = [], colors = [], sizes = [],
        weight, delivery_Charge,
    } = product;

    const allImages = [thumbnail, ...detailsImages.filter(Boolean)].filter(Boolean);
    const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : null;
    const isOutOfStock = stock <= 0;

    const displayPrice = selectedSize?.price > 0 ? selectedSize.price : price;
    const displayOriginal = selectedSize?.originalPrice > 0 ? selectedSize.originalPrice : originalPrice;
    const displayStock = selectedSize?.stock > 0 ? selectedSize.stock : stock;

    const tabs = [
        { key: 'description', label: 'Description' },
        { key: 'specifications', label: 'Specifications' },
        ...(sizes.length > 0 ? [{ key: 'sizes', label: 'Size Guide' }] : []),
    ];

    return (
        <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" style={{ background: '#f8fdf9' }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>

            <div className="max-w-6xl mx-auto">

                {/* ── Breadcrumb ── */}
                <motion.nav
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-sm text-gray-400 mb-8"
                    style={{ fontFamily: "'Lato', sans-serif" }}
                >
                    <Link to="/" className="hover:text-green-600 transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/cod-products" className="hover:text-green-600 transition-colors">COD Products</Link>
                    <span>/</span>
                    <span className="text-gray-700 font-medium line-clamp-1">{title}</span>
                </motion.nav>

                {/* ── Main Grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">

                    {/* ── Left: Images ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col gap-4"
                    >
                        {/* Main image */}
                        <div
                            className="relative rounded-2xl overflow-hidden bg-white cursor-zoom-in"
                            style={{
                                aspectRatio: '1/1',
                                border: '1px solid rgba(22,163,74,0.12)',
                                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                            }}
                            onClick={() => setImageZoomed(true)}
                        >
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={activeImage}
                                    src={allImages[activeImage]}
                                    alt={title}
                                    initial={{ opacity: 0, scale: 1.04 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.97 }}
                                    transition={{ duration: 0.3 }}
                                    className="w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            {/* Badges */}
                            <div className="absolute top-4 left-4 flex flex-col gap-2">
                                {discount && (
                                    <span className="px-3 py-1 text-sm font-bold text-white rounded-full"
                                        style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                                        -{discount}% OFF
                                    </span>
                                )}
                                {isOutOfStock && (
                                    <span className="px-3 py-1 text-sm font-bold bg-red-500 text-white rounded-full">Out of Stock</span>
                                )}
                            </div>

                            {/* COD badge */}
                            <div className="absolute top-4 right-4">
                                <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-green-700 bg-green-50 border border-green-200 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                    COD Available
                                </span>
                            </div>

                            {/* Zoom hint */}
                            <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/30 backdrop-blur-sm text-white text-xs rounded-lg">
                                Click to zoom
                            </div>

                            {/* Nav arrows */}
                            {allImages.length > 1 && (
                                <>
                                    <button onClick={e => { e.stopPropagation(); setActiveImage(i => (i - 1 + allImages.length) % allImages.length); }}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-600 hover:bg-white transition-all">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    <button onClick={e => { e.stopPropagation(); setActiveImage(i => (i + 1) % allImages.length); }}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-600 hover:bg-white transition-all">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {allImages.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {allImages.map((img, idx) => (
                                    <button key={idx} onClick={() => setActiveImage(idx)}
                                        className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden transition-all
                                            ${activeImage === idx
                                                ? 'ring-2 ring-green-500 ring-offset-1'
                                                : 'opacity-60 hover:opacity-100'}`}
                                        style={{ border: '1px solid rgba(22,163,74,0.15)' }}
                                    >
                                        <img src={img} alt={`img-${idx}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    {/* ── Right: Info ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="flex flex-col gap-6"
                    >
                        {/* Title */}
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight mb-2"
                                style={{ fontFamily: "'Outfit', sans-serif" }}>
                                {title}
                            </h1>

                            {/* Stock status */}
                            <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full
                                    ${displayStock > 0 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${displayStock > 0 ? 'bg-green-500' : 'bg-red-400'}`} />
                                    {displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}
                                </span>
                            </div>
                        </div>

                        {/* Price */}
                        <div className="p-4 rounded-2xl" style={{ background: 'linear-gradient(135deg, rgba(22,163,74,0.06), rgba(22,163,74,0.03))', border: '1px solid rgba(22,163,74,0.15)' }}>
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-extrabold text-green-700"
                                    style={{ fontFamily: "'Outfit', sans-serif" }}>
                                    ৳{displayPrice?.toLocaleString()}
                                </span>
                                {displayOriginal > displayPrice && (
                                    <span className="text-lg text-gray-400 line-through">৳{displayOriginal?.toLocaleString()}</span>
                                )}
                                {discount && (
                                    <span className="text-sm font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                                        Save {discount}%
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                {delivery_Charge > 0 ? (
                                    <span>Delivery: <strong className="text-gray-700">৳{delivery_Charge}</strong></span>
                                ) : (
                                    <span className="text-green-600 font-semibold">✓ Free Delivery</span>
                                )}
                                {weight > 0 && <span>Weight: <strong className="text-gray-700">{weight}kg</strong></span>}
                            </div>
                        </div>

                        {/* Colors */}
                        {colors.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
                                    style={{ fontFamily: "'Lato', sans-serif" }}>
                                    Color: <span className="text-green-700 normal-case font-semibold tracking-normal text-sm">{selectedColor}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c, i) => (
                                        <button key={i} onClick={() => setSelectedColor(c)}
                                            className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all
                                                ${selectedColor === c
                                                    ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                                                    : 'border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-700 bg-white'}`}>
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Sizes */}
                        {sizes.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
                                    style={{ fontFamily: "'Lato', sans-serif" }}>
                                    Size: <span className="text-green-700 normal-case font-semibold tracking-normal text-sm">{selectedSize?.name}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((s, i) => (
                                        <button key={i} onClick={() => setSelectedSize(s)}
                                            disabled={s.stock === 0}
                                            className={`min-w-[52px] px-4 py-2.5 text-sm font-bold rounded-xl border transition-all relative
                                                ${selectedSize?.name === s.name
                                                    ? 'border-green-500 bg-green-600 text-white shadow-md'
                                                    : s.stock === 0
                                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-white'
                                                        : 'border-gray-200 text-gray-700 hover:border-green-400 bg-white hover:bg-green-50'}`}>
                                            {s.name}
                                            {s.stock === 0 && (
                                                <span className="absolute inset-0 flex items-center justify-center">
                                                    <span className="absolute h-px w-full bg-gray-300 rotate-45 transform" />
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
                                style={{ fontFamily: "'Lato', sans-serif" }}>Quantity</p>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center bg-white rounded-xl overflow-hidden"
                                    style={{ border: '1px solid rgba(22,163,74,0.2)' }}>
                                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-green-700 hover:bg-green-50 transition-all text-xl font-light">
                                        −
                                    </button>
                                    <span className="w-12 text-center text-gray-900 font-bold text-base"
                                        style={{ fontFamily: "'Outfit', sans-serif" }}>{quantity}</span>
                                    <button onClick={() => setQuantity(q => q + 1)}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-green-700 hover:bg-green-50 transition-all text-xl font-light">
                                        +
                                    </button>
                                </div>
                                <span className="text-sm text-gray-400">
                                    Total: <span className="text-green-700 font-bold">৳{(displayPrice * quantity).toLocaleString()}</span>
                                </span>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                disabled={isOutOfStock}
                                className="flex-1 py-3.5 text-base font-bold text-white rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                                style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', boxShadow: '0 4px 20px rgba(22,163,74,0.35)' }}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                {isOutOfStock ? 'Out of Stock' : 'Order Now (COD)'}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => navigate(-1)}
                                className="px-6 py-3.5 text-base font-semibold text-gray-600 rounded-2xl border border-gray-200 bg-white hover:border-green-300 hover:text-green-700 transition-all"
                            >
                                ← Back
                            </motion.button>
                        </div>

                        {/* Trust badges */}
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { icon: '🚚', label: 'Fast Delivery' },
                                { icon: '💳', label: 'Pay on Delivery' },
                                { icon: '✅', label: 'Quality Assured' },
                            ].map(b => (
                                <div key={b.label} className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-xl text-center"
                                    style={{ border: '1px solid rgba(22,163,74,0.1)' }}>
                                    <span className="text-xl">{b.icon}</span>
                                    <span className="text-xs text-gray-500 font-medium leading-tight">{b.label}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* ── Tabs Section ── */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl overflow-hidden"
                    style={{ border: '1px solid rgba(22,163,74,0.12)', boxShadow: '0 4px 24px rgba(0,0,0,0.04)' }}
                >
                    {/* Tab bar */}
                    <div className="flex border-b border-gray-100 px-2 pt-2 gap-1">
                        {tabs.map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`relative px-6 py-3 text-sm font-semibold transition-all rounded-t-xl
                                    ${activeTab === tab.key ? 'text-green-700' : 'text-gray-400 hover:text-gray-600'}`}
                                style={{ fontFamily: "'Outfit', sans-serif" }}
                            >
                                {tab.label}
                                {activeTab === tab.key && (
                                    <motion.div layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500 rounded-full" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="p-6"
                        >
                            {activeTab === 'description' && (
                                <div className="prose prose-green max-w-none">
                                    <p className="text-gray-600 leading-relaxed text-base whitespace-pre-wrap"
                                        style={{ fontFamily: "'Lato', sans-serif" }}>
                                        {description || 'No description available.'}
                                    </p>
                                </div>
                            )}

                            {activeTab === 'specifications' && (
                                <div>
                                    {specifications.length === 0 ? (
                                        <p className="text-gray-400 text-sm">No specifications listed.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {specifications.map((spec, i) => (
                                                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-green-50/50"
                                                    style={{ border: '1px solid rgba(22,163,74,0.1)' }}>
                                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[80px]"
                                                        style={{ fontFamily: "'Lato', sans-serif" }}>
                                                        {spec.key}
                                                    </span>
                                                    <span className="text-sm text-gray-700 font-medium">{spec.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'sizes' && (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-green-100">
                                                {['Size', 'Stock', 'Price', 'Orig. Price', 'Weight', 'Delivery'].map(h => (
                                                    <th key={h} className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                                                        style={{ fontFamily: "'Lato', sans-serif" }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sizes.map((s, i) => (
                                                <tr key={i}
                                                    className={`border-b border-gray-50 transition-colors ${selectedSize?.name === s.name ? 'bg-green-50' : 'hover:bg-gray-50'}`}>
                                                    <td className="py-3 px-4 font-bold text-green-700">{s.name || '—'}</td>
                                                    <td className="py-3 px-4 text-gray-600">{s.stock ?? '—'}</td>
                                                    <td className="py-3 px-4 text-gray-700 font-semibold">{s.price > 0 ? `৳${s.price}` : '—'}</td>
                                                    <td className="py-3 px-4 text-gray-400">{s.originalPrice > 0 ? `৳${s.originalPrice}` : '—'}</td>
                                                    <td className="py-3 px-4 text-gray-500">{s.weight > 0 ? `${s.weight}kg` : '—'}</td>
                                                    <td className="py-3 px-4 text-gray-500">{s.delivery_Charge > 0 ? `৳${s.delivery_Charge}` : 'Free'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </motion.div>
            </div>

            {/* ── Lightbox ── */}
            <AnimatePresence>
                {imageZoomed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setImageZoomed(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center p-6 cursor-zoom-out"
                        style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
                    >
                        <motion.img
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            src={allImages[activeImage]}
                            alt={title}
                            className="max-w-full max-h-full object-contain rounded-2xl"
                            style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}
                            onClick={e => e.stopPropagation()}
                        />
                        <button onClick={() => setImageZoomed(false)}
                            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 flex items-center justify-center transition-all">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CodProductDetails;