import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../NewResellar/Context/MyContext';
import toast from 'react-hot-toast'; // Ensure you have react-hot-toast installed
import Loader from '../Loader/Loader';

const CodProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const base_url = import.meta.env.VITE_BASE_URL;
    const { currentUser, currentUserLoading } = useAuth();

    // Original States
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [activeImage, setActiveImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [imageZoomed, setImageZoomed] = useState(false);

    // New States for Checkout
    const [showCheckout, setShowCheckout] = useState(false);
    const [formData, setFormData] = useState({
        name: currentUser?.displayName || currentUser?.name || '',
        phone: currentUser?.phoneNumber || currentUser?.phone || '',
        address: '',
        city: '',
        notes: ''
    });
    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);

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

    // Toggle to Checkout Page
    const handleOrder = () => {
        if (!product) return;
        if (product.sizes?.length > 0 && !selectedSize) return toast.error('Please select a size');
        if (product.colors?.length > 0 && !selectedColor) return toast.error('Please select a color');
        if (quantity < 1) return toast.error('Please select a quantity');

        setShowCheckout(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Confirm Order API Call
    const handleConfirmOrder = async () => {
        if (!formData.name.trim()) return toast.error('Please enter your full name');
        if (!formData.phone.trim()) return toast.error('Please enter your phone number');
        if (!formData.address.trim()) return toast.error('Please enter your delivery address');
        if (!formData.city.trim()) return toast.error('Please enter your city/area');

        setPlacingOrder(true);
        try {
            const orderData = {
                userEmail: currentUser?.email,
                customerName: formData.name,
                customerPhone: formData.phone,
                customerAddress: formData.address,
                customerCity: formData.city,
                orderNotes: formData.notes,
                product,
                selectedSize,
                selectedColor,
                quantity,
                product_total_price: (selectedSize?.price || product.price) * quantity,
                delivery_charge: delivery_Charge || 0,
                grand_total: ((selectedSize?.price || product.price) * quantity) + (delivery_Charge || 0),
                paymentMethod: 'COD',
                orderStatus: 'Pending',
                orderDate: new Date().toISOString(),
                orderTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };

            // Adjust the endpoint '/cod-order' as per your backend API
            const res = await axios.post(`${base_url}/cod_order_management`, orderData);

            if (res.data) {
                setOrderSuccess(true);
            } else {
                throw new Error('Order failed');
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setPlacingOrder(false);
        }
    };

    // Cancel Checkout & Toggle Back
    const handleCancelCheckout = () => {
        setShowCheckout(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) return (
        <div className="">
            <Loader />
        </div>
    );

    if (error || !product) return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-5" style={{ background: '#f8faff' }}>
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
                style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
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

    // ─────────────────────────────────────────────────────────────
    // ── CHECKOUT VIEW (Toggled when Order Now is clicked) ──
    // ─────────────────────────────────────────────────────────────
    if (showCheckout) {
        return (
            <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" style={{ background: '#f8faff' }}>
                <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>

                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-8"
                    >
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                Checkout
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">Complete your order details below</p>
                        </div>
                        <button
                            onClick={handleCancelCheckout}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600 bg-white rounded-xl border border-gray-200 hover:from-blue-600 hover:to-blue-700 transition-all"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to Product
                        </button>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left: Delivery Details Form */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
                            style={{ border: '1px solid rgba(37,99,235,0.12)' }}
                        >
                            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                <span className="w-8 h-8 rounded-lg text-blue-600 text-blue-600 flex items-center justify-center text-sm font-bold">1</span>
                                Delivery Information
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:border-blue-500 outline-none transition-all text-gray-700 bg-gray-50/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone Number *</label>
                                    <input
                                        type="tel"
                                        placeholder="01XXXXXXXXX"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:border-blue-500 outline-none transition-all text-gray-700 bg-gray-50/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">City / Area *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Dhaka, Mirpur"
                                        value={formData.city}
                                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:border-blue-500 outline-none transition-all text-gray-700 bg-gray-50/50"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Delivery Address *</label>
                                    <textarea
                                        rows="3"
                                        placeholder="House no, Road no, Area, Landmark..."
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:border-blue-500 outline-none transition-all text-gray-700 bg-gray-50/50 resize-none"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Order Notes (Optional)</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Any special instructions for delivery..."
                                        value={formData.notes}
                                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:border-blue-500 outline-none transition-all text-gray-700 bg-gray-50/50 resize-none"
                                    />
                                </div>
                            </div>

                            {/* Payment Method Info */}
                            <div className="mt-8 p-4 rounded-xl text-blue-600 border border-blue-500/25 flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                                    <span className="text-xl">💵</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-blue-600 text-sm">Cash on Delivery (COD)</h4>
                                    <p className="text-blue-600 text-xs mt-0.5">Pay with cash when your order is delivered.</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right: Order Summary */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="lg:col-span-1"
                        >
                            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-8" style={{ border: '1px solid rgba(37,99,235,0.12)' }}>
                                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                    <span className="w-8 h-8 rounded-lg text-blue-600 text-blue-600 flex items-center justify-center text-sm font-bold">2</span>
                                    Order Summary
                                </h2>

                                {/* Product Info */}
                                <div className="flex gap-4 p-3 rounded-xl bg-gray-50 mb-6" style={{ border: '1px solid rgba(0,0,0,0.03)' }}>
                                    <img src={thumbnail} alt={title} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold text-gray-800 line-clamp-2 leading-tight">{title}</h4>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {selectedSize && <span className="text-xs px-2 py-0.5 bg-white border border-gray-200 rounded-md text-gray-600">Size: {selectedSize.name}</span>}
                                            {selectedColor && <span className="text-xs px-2 py-0.5 bg-white border border-gray-200 rounded-md text-gray-600">Color: {selectedColor}</span>}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">Qty: {quantity}</p>
                                    </div>
                                </div>

                                {/* Price Breakdown */}
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-semibold text-gray-800">৳{((selectedSize?.price || product.price) * quantity).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Delivery Charge</span>
                                        <span className="font-semibold text-gray-800">{delivery_Charge > 0 ? `৳${delivery_Charge}` : 'Free'}</span>
                                    </div>
                                    <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                                        <span className="text-base font-bold text-gray-800">Total</span>
                                        <span className="text-xl font-extrabold text-blue-600" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                            ৳{(((selectedSize?.price || product.price) * quantity) + (delivery_Charge || 0)).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-col gap-3">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleConfirmOrder}
                                        disabled={placingOrder}
                                        className="w-full py-3.5 text-base font-bold text-white rounded-xl disabled:opacity-70 transition-all flex items-center justify-center gap-2"
                                        style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)' }}
                                    >
                                        {placingOrder ? (
                                            <>
                                                <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                Confirm Order
                                            </>
                                        )}
                                    </motion.button>

                                    <button
                                        onClick={handleCancelCheckout}
                                        disabled={placingOrder}
                                        className="w-full py-3 text-sm font-semibold text-gray-600 rounded-xl border border-gray-200 bg-white hover:border-red-300 hover:text-red-600 transition-all disabled:opacity-50"
                                    >
                                        Cancel Order
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Professional Loading Overlay */}
                <AnimatePresence>
                    {placingOrder && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm"
                        >
                            <motion.div
                                initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                                className="bg-white p-8 rounded-2xl flex flex-col items-center gap-4 shadow-2xl"
                            >
                                <div className="w-12 h-12 rounded-2xl border-2 border-blue-500/30 border-t-blue-600 animate-spin" />
                                <p className="text-blue-600 font-semibold" style={{ fontFamily: "'Outfit', sans-serif" }}>Placing your order...</p>
                                <p className="text-gray-400 text-xs">Please do not close this window</p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Success Modal */}
                <AnimatePresence>
                    {orderSuccess && (
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                        >
                            <motion.div
                                initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 20 }}
                                className="bg-white p-8 rounded-2xl flex flex-col items-center gap-4 shadow-2xl max-w-sm w-full text-center"
                            >
                                <motion.div
                                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                    className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center"
                                >
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                    </svg>
                                </motion.div>
                                <h3 className="text-xl font-bold text-gray-800" style={{ fontFamily: "'Outfit', sans-serif" }}>Order Placed Successfully!</h3>
                                <p className="text-gray-500 text-sm">Your order has been confirmed. We will deliver it to your address soon.</p>
                                <button
                                    onClick={() => navigate('/')} // Change '/' to your products page route if needed
                                    className="mt-2 w-full py-3 text-base font-bold text-white rounded-xl transition-all hover:opacity-90"
                                    style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}
                                >
                                    Continue Shopping
                                </button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // ── ORIGINAL PRODUCT DETAILS VIEW ──
    // ─────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" style={{ background: '#f8faff' }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Lato:wght@300;400;700&display=swap');`}</style>

            <div className="max-w-6xl mx-auto">

                {/* ── Breadcrumb ── */}
                <motion.nav
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-sm text-gray-400 mb-8"
                    style={{ fontFamily: "'Lato', sans-serif" }}
                >
                    <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/cod_products" className="hover:text-blue-600 transition-colors">COD Products</Link>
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
                                border: '1px solid rgba(37,99,235,0.12)',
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
                                        style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
                                        -{discount}% OFF
                                    </span>
                                )}
                                {isOutOfStock && (
                                    <span className="px-3 py-1 text-sm font-bold bg-red-500 text-white rounded-full">Out of Stock</span>
                                )}
                            </div>

                            {/* COD badge */}
                            <div className="absolute top-4 right-4">
                                <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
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
                                                ? 'ring-2 ring-blue-500 ring-offset-1'
                                                : 'opacity-60 hover:opacity-100'}`}
                                        style={{ border: '1px solid rgba(37,99,235,0.15)' }}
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
                                    ${displayStock > 0 ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${displayStock > 0 ? 'bg-blue-500' : 'bg-red-400'}`} />
                                    {displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}
                                </span>
                            </div>
                        </div>

                        {/* Price */}
                        <div className="p-4 rounded-2xl" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.06), rgba(37,99,235,0.03))', border: '1px solid rgba(37,99,235,0.15)' }}>
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-extrabold text-blue-700"
                                    style={{ fontFamily: "'Outfit', sans-serif" }}>
                                    ৳{displayPrice?.toLocaleString()}
                                </span>
                                {displayOriginal > displayPrice && (
                                    <span className="text-lg text-gray-400 line-through">৳{displayOriginal?.toLocaleString()}</span>
                                )}
                                {discount && (
                                    <span className="text-sm font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                                        Save {discount}%
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                {delivery_Charge > 0 ? (
                                    <span>Delivery: <strong className="text-gray-700">৳{delivery_Charge}</strong></span>
                                ) : (
                                    <span className="text-blue-600 font-semibold">✓ Free Delivery</span>
                                )}
                                {weight > 0 && <span>Weight: <strong className="text-gray-700">{weight}kg</strong></span>}
                            </div>
                        </div>

                        {/* Colors */}
                        {colors.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3"
                                    style={{ fontFamily: "'Lato', sans-serif" }}>
                                    Color: <span className="text-blue-700 normal-case font-semibold tracking-normal text-sm">{selectedColor}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c, i) => (
                                        <button key={i} onClick={() => setSelectedColor(c)}
                                            className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all
                                                ${selectedColor === c
                                                    ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                                                    : 'border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-700 bg-white'}`}>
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
                                    Size: <span className="text-blue-700 normal-case font-semibold tracking-normal text-sm">{selectedSize?.name}</span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((s, i) => (
                                        <button key={i} onClick={() => setSelectedSize(s)}
                                            disabled={s.stock === 0}
                                            className={`min-w-[52px] px-4 py-2.5 text-sm font-bold rounded-xl border transition-all relative
                                                ${selectedSize?.name === s.name
                                                    ? 'border-blue-500 bg-blue-600 text-white shadow-md'
                                                    : s.stock === 0
                                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-white'
                                                        : 'border-gray-200 text-gray-700 hover:border-blue-400 bg-white hover:bg-blue-50'}`}>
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
                                    style={{ border: '1px solid rgba(37,99,235,0.2)' }}>
                                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-blue-700 hover:bg-blue-50 transition-all text-xl font-light">
                                        −
                                    </button>
                                    <span className="w-12 text-center text-gray-900 font-bold text-base"
                                        style={{ fontFamily: "'Outfit', sans-serif" }}>{quantity}</span>
                                    <button onClick={() => setQuantity(q => q + 1)}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-blue-700 hover:bg-blue-50 transition-all text-xl font-light">
                                        +
                                    </button>
                                </div>
                                <span className="text-sm text-gray-400">
                                    Total: <span className="text-blue-700 font-bold">৳{(displayPrice * quantity).toLocaleString()}</span>
                                </span>
                            </div>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <motion.button
                                onClick={handleOrder}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                disabled={isOutOfStock}
                                className="flex-1 py-3.5 text-base font-bold text-white rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                                style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)' }}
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
                                className="px-6 py-3.5 text-base font-semibold text-gray-600 rounded-2xl border border-gray-200 bg-white hover:border-blue-300 hover:text-blue-700 transition-all"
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
                                    style={{ border: '1px solid rgba(37,99,235,0.1)' }}>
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
                    style={{ border: '1px solid rgba(37,99,235,0.12)', boxShadow: '0 4px 24px rgba(0,0,0,0.04)' }}
                >
                    {/* Tab bar */}
                    <div className="flex border-b border-gray-100 px-2 pt-2 gap-1">
                        {tabs.map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`relative px-6 py-3 text-sm font-semibold transition-all rounded-t-xl
                                    ${activeTab === tab.key ? 'text-blue-700' : 'text-gray-400 hover:text-gray-600'}`}
                                style={{ fontFamily: "'Outfit', sans-serif" }}
                            >
                                {tab.label}
                                {activeTab === tab.key && (
                                    <motion.div layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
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
                                                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/50"
                                                    style={{ border: '1px solid rgba(37,99,235,0.1)' }}>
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
                                            <tr className="border-b border-blue-100">
                                                {['Size', 'Stock', 'Price', 'Orig. Price', 'Weight', 'Delivery'].map(h => (
                                                    <th key={h} className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                                                        style={{ fontFamily: "'Lato', sans-serif" }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sizes.map((s, i) => (
                                                <tr key={i}
                                                    className={`border-b border-gray-50 transition-colors ${selectedSize?.name === s.name ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                                                    <td className="py-3 px-4 font-bold text-blue-700">{s.name || '—'}</td>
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