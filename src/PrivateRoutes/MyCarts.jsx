import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiShoppingCart, FiTrash2, FiPackage, FiPlus, FiMinus,
    FiArrowRight, FiTag, FiTruck, FiArrowLeft, FiMapPin,
    FiUser, FiPhone, FiFileText, FiAlertCircle, FiCheckCircle,
} from 'react-icons/fi';
import useCarts from './../NewResellar/Hooks/useCarts';
import { HiShieldCheck } from 'react-icons/hi';
import axios from 'axios';
import toast from 'react-hot-toast';

/* ── Animation variants ─────────────────────────────────── */
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, x: -40, scale: 0.96, transition: { duration: 0.25, ease: 'easeIn' } },
};
const slideVariants = {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, x: -40, transition: { duration: 0.25, ease: 'easeIn' } },
};

/* ── Bangladesh Districts (sample — extend as needed) ───── */
const DISTRICTS = [
    "Bagerhat",
    "Bandarban",
    "Barguna",
    "Barishal",
    "Bhola",
    "Bogura",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Chuadanga",
    "Cox's Bazar",
    "Cumilla",
    "Dhaka",
    "Dinajpur",
    "Faridpur",
    "Feni",
    "Gaibandha",
    "Gazipur",
    "Gopalganj",
    "Habiganj",
    "Jamalpur",
    "Jashore",
    "Jhalokathi",
    "Jhenaidah",
    "Joypurhat",
    "Khagrachhari",
    "Khulna",
    "Kishoreganj",
    "Kurigram",
    "Kushtia",
    "Lakshmipur",
    "Lalmonirhat",
    "Madaripur",
    "Magura",
    "Manikganj",
    "Meherpur",
    "Moulvibazar",
    "Munshiganj",
    "Mymensingh",
    "Naogaon",
    "Narail",
    "Narayanganj",
    "Narsingdi",
    "Natore",
    "Netrokona",
    "Nilphamari",
    "Noakhali",
    "Pabna",
    "Panchagarh",
    "Patuakhali",
    "Pirojpur",
    "Rajbari",
    "Rajshahi",
    "Rangamati",
    "Rangpur",
    "Satkhira",
    "Shariatpur",
    "Sherpur",
    "Sirajganj",
    "Sunamganj",
    "Sylhet",
    "Tangail",
    "Thakurgaon"
];

/* ── Empty state ─────────────────────────────────────────── */
const EmptyCart = () => (
    <motion.div
        initial={{ opacity: 0, scale: 0.93 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center justify-center py-24 px-6 text-center"
    >
        <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-center mb-6"
        >
            <FiShoppingCart className="text-orange-500" size={32} />
        </motion.div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
        <p className="text-sm text-slate-400 max-w-[220px] leading-relaxed">
            Add some products to get started with your order
        </p>
        <Link
            to="/"
            className="mt-7 inline-block px-7 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors duration-200"
        >
            Browse Products
        </Link>
    </motion.div>
);

/* ── Cart item skeleton loader ───────────────────────────── */
const SkeletonItem = () => (
    <div className="bg-white rounded-2xl border border-stone-100 p-5 mb-3 flex gap-4 animate-pulse">
        <div className="w-[88px] h-[88px] rounded-xl bg-slate-100 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="h-3 bg-slate-100 rounded w-1/3" />
            <div className="h-3 bg-slate-100 rounded w-1/2 mt-4" />
        </div>
    </div>
);

/* ── Single cart item ────────────────────────────────────── */
const CartItem = ({ item, onRemove, onQtyChange }) => {
    const [qty, setQty] = useState(item.productQuantity || 1);
    const base_url = import.meta.env.VITE_BASE_URL;

    const handleRemove = async () => {
        const itemid = item._id?.$oid || item._id;
        try {
            const res = await axios.delete(`${base_url}/cart/${itemid}`);
            if (res) {
                toast.success("Item removed from cart.");
                onRemove?.(itemid);
            }
        } catch {
            toast.error("Failed to remove item.");
        }
    };

    const handleQty = async (delta) => {
        const next = Math.max(item.productMoq || 1, qty + delta);
        setQty(next);
        onQtyChange?.(item._id?.$oid || item._id, next);
        try {
            const itemid = item._id?.$oid || item._id;
            await axios.patch(`${base_url}/cart/${itemid}`, { productQuantity: next });
        } catch {
            toast.error("Failed to update quantity.");
        }
    };

    // currency rate ---->
    const [currencyRate, setCurrencyRate] = useState(20);

    const sellPrice = item.selectedSku?.sell_price * currencyRate || item?.productPrice;
    const origPrice = item.selectedSku?.original_price * currencyRate || item?.productPrice;
    const lineTotal = sellPrice * qty;
    const moq = item.productMoq || 1;

    return (
        <motion.div
            layout
            variants={itemVariants}
            exit="exit"
            className="relative bg-white rounded-2xl border border-stone-100 p-5 mb-3 flex gap-4 overflow-hidden group"
        >
            {/* Orange accent bar */}
            <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.15, duration: 0.4 }}
                className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-orange-500 to-orange-400 origin-top rounded-l-2xl"
            />

            {/* Product image */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="shrink-0 w-[88px] h-[88px] rounded-xl overflow-hidden border border-stone-100"
            >
                <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.src = 'https://placehold.co/88x88/f5f5f5/ccc?text=IMG'; }}
                />
            </motion.div>

            {/* Details */}
            <div className="flex-1 min-w-0">
                {/* Name */}
                <p className="text-sm font-semibold text-slate-800 leading-snug mb-2 line-clamp-2">
                    {item.productName}
                </p>

                {/* Badges */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-[11px] bg-orange-50 text-orange-600 border border-orange-200 px-2.5 py-0.5 rounded-full font-medium capitalize">
                        {item.productCategory}
                    </span>
                    {item.productSubCategory && (
                        <span className="text-[11px] bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-full font-medium">
                            {item.productSubCategory}
                        </span>
                    )}
                    {item.selectedSku?.name && (
                        <span className="text-[11px] text-blue-600 text-blue-600 border border-blue-500/25 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                            <FiTag size={9} />
                            {item.selectedSku.name}
                        </span>
                    )}
                </div>

                {/* Price + Qty row */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                    {/* Price */}
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-bold text-orange-500">
                            ৳{sellPrice.toLocaleString()}
                        </span>
                        {origPrice && (
                            <span className="text-xs text-slate-400 line-through">
                                ৳{origPrice.toLocaleString()}
                            </span>
                        )}
                    </div>

                    {/* Qty stepper */}
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                        <motion.button
                            whileTap={{ scale: 0.85 }}
                            onClick={() => handleQty(-1)}
                            disabled={qty <= moq}
                            className={`w-8 h-8 flex items-center justify-center transition-colors
                                ${qty <= moq ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:bg-slate-50 cursor-pointer'}`}
                        >
                            <FiMinus size={11} />
                        </motion.button>
                        <span className="px-3 h-8 flex items-center text-sm font-semibold text-slate-700 border-x border-slate-200">
                            {qty}
                        </span>
                        <motion.button
                            whileTap={{ scale: 0.85 }}
                            onClick={() => handleQty(1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                            <FiPlus size={11} />
                        </motion.button>
                    </div>
                </div>

                {/* Bottom row — delivery + total + delete */}
                <div className="flex items-center justify-between mt-2.5 flex-wrap gap-2">
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                        <FiTruck size={11} />
                        <span>Delivery ৳{item.deliveryCharge}</span>
                        {moq > 1 && (
                            <span className="ml-2 bg-amber-50 text-amber-600 border border-amber-200 px-1.5 py-0.5 rounded-md text-[10px] font-medium">
                                MOQ {moq}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-slate-600">
                            ৳{lineTotal.toLocaleString()}
                        </span>
                        <motion.button
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={handleRemove}
                            className="text-slate-300 hover:text-red-400 transition-colors duration-200 p-1"
                            title="Remove"
                        >
                            <FiTrash2 size={14} />
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

/* ── Order summary card (cart view) ──────────────────────── */
const OrderSummary = ({ carts, subtotal, totalDelivery, grandTotal, onProceed }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-white rounded-2xl border border-stone-100 p-6 sticky top-6"
    >
        {/* Header */}
        <div className="flex items-center gap-2 mb-5">
            <FiPackage className="text-orange-500" size={16} />
            <h2 className="text-[15px] font-bold text-slate-800">Order Summary</h2>
        </div>

        {/* Pricing rows */}
        <div className="space-y-3 mb-5">
            <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal ({carts.length} item{carts.length > 1 ? 's' : ''})</span>
                <span className="font-semibold text-slate-700">৳{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
                <span>Delivery charges</span>
                <span className="font-semibold text-slate-700">৳{totalDelivery.toLocaleString()}</span>
            </div>
            <div className="h-px bg-slate-100 my-1" />
            <div className="flex justify-between text-base">
                <span className="font-bold text-slate-800">Grand Total</span>
                <motion.span
                    key={grandTotal}
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="font-bold text-orange-500"
                >
                    ৳{grandTotal.toLocaleString()}
                </motion.span>
            </div>
        </div>

        {/* Items breakdown */}
        <div className="bg-stone-50 rounded-xl p-3 mb-5">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Items
            </p>
            <div className="space-y-1">
                {carts.map(c => (
                    <div
                        key={c._id?.$oid || c._id}
                        className="flex justify-between text-xs text-slate-500"
                    >
                        <span className="max-w-[170px] truncate">{c.productName}</span>
                        <span className="font-semibold text-slate-600 shrink-0 ml-2">
                            ×{c.productQuantity || 1}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        {/* CTA */}
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onProceed}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-600 text-white text-sm font-bold rounded-xl transition-colors duration-200"
        >
            Proceed to Checkout
            <FiArrowRight size={15} />
        </motion.button>

        {/* Trust badge */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
            <HiShieldCheck size={12} className="text-slate-300" />
            <p className="text-[11px] text-slate-300 text-center">
                Secure checkout · Cash on delivery
            </p>
        </div>
    </motion.div>
);

/* ── Reusable form field ─────────────────────────────────── */
const FormField = ({ label, icon: Icon, error, children }) => (
    <div>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
            {Icon && <Icon size={12} className="text-orange-400" />}
            {label}
        </label>
        {children}
        {error && (
            <p className="flex items-center gap-1 text-[11px] text-red-500 mt-1">
                <FiAlertCircle size={11} /> {error}
            </p>
        )}
    </div>
);

const inputClass = "w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-slate-200 rounded-xl outline-none focus:border-orange-400 focus:bg-white transition-colors placeholder:text-slate-300";

/* ── Checkout view (toggled) ─────────────────────────────── */
const CheckoutView = ({
    carts, subtotal, totalDelivery, grandTotal,
    deliveryInfo, setDeliveryInfo, errors,
    termsAccepted, setTermsAccepted,
    onBack, onCheckout,
}) => {
    const handleChange = (field) => (e) => {
        setDeliveryInfo(prev => ({ ...prev, [field]: e.target.value }));
    };

    return (
        <motion.div
            variants={slideVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
        >
            {/* Back button */}
            <button
                onClick={onBack}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-orange-500 transition-colors mb-5"
            >
                <FiArrowLeft size={15} />
                Back to cart
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-6 items-start">
                {/* ── Delivery information form ── */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <div className="flex items-center gap-2 mb-5">
                        <FiMapPin className="text-orange-500" size={16} />
                        <h2 className="text-[15px] font-bold text-slate-800">Delivery Information</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <FormField label="Full Name" icon={FiUser} error={errors.name}>
                            <input
                                type="text"
                                value={deliveryInfo.name}
                                onChange={handleChange('name')}
                                placeholder="Your full name"
                                className={inputClass}
                            />
                        </FormField>

                        <FormField label="Contact Number" icon={FiPhone} error={errors.phone}>
                            <input
                                type="tel"
                                value={deliveryInfo.phone}
                                onChange={handleChange('phone')}
                                placeholder="01XXXXXXXXX"
                                className={inputClass}
                            />
                        </FormField>

                        <FormField label="District" icon={FiMapPin} error={errors.district}>
                            <select
                                value={deliveryInfo.district}
                                onChange={handleChange('district')}
                                className={inputClass}
                            >
                                <option value="">Select district</option>
                                {DISTRICTS.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </FormField>

                        <FormField label="Thana / Upazila" icon={FiMapPin} error={errors.thana}>
                            <input
                                type="text"
                                value={deliveryInfo.thana}
                                onChange={handleChange('thana')}
                                placeholder="e.g. Mohammadpur"
                                className={inputClass}
                            />
                        </FormField>
                    </div>

                    <div className="mb-4">
                        <FormField label="Full Address" icon={FiMapPin} error={errors.address}>
                            <textarea
                                rows={3}
                                value={deliveryInfo.address}
                                onChange={handleChange('address')}
                                placeholder="House, road, area, landmark..."
                                className={`${inputClass} resize-none`}
                            />
                        </FormField>
                    </div>

                    <div className="mb-1">
                        <FormField label="Order Notes (optional)" icon={FiFileText}>
                            <textarea
                                rows={2}
                                value={deliveryInfo.notes}
                                onChange={handleChange('notes')}
                                placeholder="Any special instructions for this order..."
                                className={`${inputClass} resize-none`}
                            />
                        </FormField>
                    </div>

                    {/* Local delivery charge notice */}
                    <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-3.5 mt-5">
                        <FiAlertCircle className="text-amber-500 mt-0.5 shrink-0" size={15} />
                        <p className="text-xs text-amber-700 leading-relaxed">
                            Local delivery charge will be added after the product arrives in Bangladesh,
                            based on your district and thana. This amount is not included in the total shown now.
                        </p>
                    </div>

                    {/* Terms and conditions */}
                    <label className="flex items-start gap-2.5 mt-4 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-orange-500 cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-slate-500 leading-relaxed">
                            I have read and agree to the{' '}
                            <span className="text-orange-500 font-semibold">Terms &amp; Conditions</span>{' '}
                            and{' '}
                            <span className="text-orange-500 font-semibold">Return Policy</span>, and I
                            understand the local delivery charge will be added later.
                        </span>
                    </label>
                    {errors.terms && (
                        <p className="flex items-center gap-1 text-[11px] text-red-500 mt-1.5">
                            <FiAlertCircle size={11} /> {errors.terms}
                        </p>
                    )}
                </div>

                {/* ── Summary + checkout ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="bg-white rounded-2xl border border-stone-100 p-6 sticky top-6"
                >
                    <div className="flex items-center gap-2 mb-5">
                        <FiPackage className="text-orange-500" size={16} />
                        <h2 className="text-[15px] font-bold text-slate-800">Order Summary</h2>
                    </div>

                    <div className="bg-stone-50 rounded-xl p-3 mb-5">
                        <div className="space-y-1">
                            {carts.map(c => (
                                <div
                                    key={c._id?.$oid || c._id}
                                    className="flex justify-between text-xs text-slate-500"
                                >
                                    <span className="max-w-[170px] truncate">{c.productName}</span>
                                    <span className="font-semibold text-slate-600 shrink-0 ml-2">
                                        ×{c.productQuantity || 1}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-3 mb-5">
                        <div className="flex justify-between text-sm text-slate-500">
                            <span>Subtotal</span>
                            <span className="font-semibold text-slate-700">৳{subtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-500">
                            <span>Delivery charges</span>
                            <span className="font-semibold text-slate-700">৳{totalDelivery.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs text-amber-600">
                            <span>Local delivery (added later)</span>
                            <span className="font-semibold">TBD</span>
                        </div>
                        <div className="h-px bg-slate-100 my-1" />
                        <div className="flex justify-between text-base">
                            <span className="font-bold text-slate-800">Grand Total</span>
                            <span className="font-bold text-orange-500">৳{grandTotal.toLocaleString()}</span>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onCheckout}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-600 text-white text-sm font-bold rounded-xl transition-colors duration-200"
                    >
                        <FiCheckCircle size={15} />
                        Checkout
                    </motion.button>

                    <div className="flex items-center justify-center gap-1.5 mt-3">
                        <HiShieldCheck size={12} className="text-slate-300" />
                        <p className="text-[11px] text-slate-300 text-center">
                            Secure checkout · Cash on delivery
                        </p>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

/* ── Main component ──────────────────────────────────────── */
const MyCarts = () => {
    const { carts: initialCarts, cartsLoading } = useCarts();
    const [carts, setCarts] = useState(null);
    const [currencyRate, setCurrencyRate] = useState(20);
    const activeCarts = carts ?? initialCarts ?? [];

    // ── Toggle between 'cart' and 'checkout' views ──
    const [view, setView] = useState('cart');

    // ── Delivery info form state ──
    const [deliveryInfo, setDeliveryInfo] = useState({
        name: '',
        phone: '',
        district: '',
        thana: '',
        address: '',
        notes: '',
    });
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [errors, setErrors] = useState({});

    const handleRemove = (id) => {
        setCarts(prev => (prev ?? initialCarts ?? []).filter(c => (c._id?.$oid || c._id) !== id));
    };

    const handleQtyChange = (id, qty) => {
        setCarts(prev => (prev ?? initialCarts ?? []).map(c =>
            (c._id?.$oid || c._id) === id ? { ...c, productQuantity: qty } : c
        ));
    };

    const subtotal = activeCarts.reduce((sum, c) => {
        const qty = c.productQuantity || 1;
        return sum + (c.selectedSku?.sell_price * currencyRate) * qty;
    }, 0);

    const totalDelivery = activeCarts.reduce((sum, c) => {
        const qty = c.productQuantity || 1;
        return sum + (c.deliveryCharge * qty);
    }, 0);
    const grandTotal = subtotal + totalDelivery;

    /* Loading */
    if (cartsLoading) {
        return (
            <div className="min-h-screen bg-stone-50 px-4 py-8 max-w-5xl mx-auto">
                <div className="h-8 w-32 bg-slate-100 rounded-lg animate-pulse mb-8" />
                {[1, 2, 3].map(i => <SkeletonItem key={i} />)}
            </div>
        );
    }

    // ── Toggle to checkout view ──
    const handleProceedToCheckout = () => {
        setView('checkout');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Toggle back to cart view ──
    const handleBackToCart = () => {
        setView('cart');
    };

    // ── Validate delivery info ──
    const validate = () => {
        const next = {};
        if (!deliveryInfo.name.trim()) next.name = 'Name is required';
        if (!deliveryInfo.phone.trim()) next.phone = 'Contact number is required';
        else if (!/^01[0-9]{9}$/.test(deliveryInfo.phone.trim())) next.phone = 'Enter a valid BD phone number';
        if (!deliveryInfo.district) next.district = 'Please select a district';
        if (!deliveryInfo.thana.trim()) next.thana = 'Thana / Upazila is required';
        if (!deliveryInfo.address.trim()) next.address = 'Address is required';
        if (!termsAccepted) next.terms = 'You must accept the Terms & Conditions to continue';
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    // ── Order confirm function ──
    const handleConfirmOrder = async (finalData) => {
        const base_url = import.meta.env.VITE_BASE_URL;
        const toastId = toast.loading("Redirecting to payment...");
        try {
            const res = await axios.post(`${base_url}/sslcommerz-checkout`, finalData);
            if (res?.data?.url) {
                toast.dismiss(toastId);
                window.location.href = res.data.url;
            } else {
                toast.error("Payment gateway URL not received.", { id: toastId });
            }
        } catch (err) {
            console.error("Checkout error:", err);
            toast.error("Failed to initiate checkout. Please try again.", { id: toastId });
        }
    };

    // ── Runs on Checkout button click ──
    const handleCheckout = () => {
        if (!validate()) {
            toast.error("Please fill in all required fields.");
            return;
        }

        const finalData = {
            items: activeCarts,
            pricing: {
                subtotal,
                totalDelivery,
                grandTotal,
                currencyRate,
            },
            deliveryInfo,
            termsAccepted,
            createdAt: new Date().toISOString(),
        };

        handleConfirmOrder(finalData);
    };

    return (
        <div className="min-h-screen bg-stone-50 px-4 pb-20 pt-8">
            <div className="w-full">

                {/* ── Page header ── */}
                <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-7"
                >
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-center shrink-0">
                            <FiShoppingCart className="text-orange-500" size={18} />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {view === 'cart' ? 'My Cart' : 'Checkout'}
                        </h1>
                        <AnimatePresence>
                            {view === 'cart' && activeCarts.length > 0 && (
                                <motion.span
                                    key={activeCarts.length}
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.6, opacity: 0 }}
                                    className="bg-orange-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full"
                                >
                                    {activeCarts.length}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>
                    <p className="text-sm text-slate-400 pl-[52px]">
                        {view === 'cart'
                            ? (activeCarts.length === 0
                                ? 'Nothing here yet'
                                : `${activeCarts.length} item${activeCarts.length > 1 ? 's' : ''} waiting for checkout`)
                            : 'Fill in your delivery details to complete the order'}
                    </p>
                </motion.div>

                <AnimatePresence mode="wait">
                    {view === 'cart' ? (
                        <motion.div
                            key="cart-view"
                            variants={slideVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                        >
                            {/* ── Grid layout ── */}
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_340px] gap-6 items-start">

                                {/* Items list */}
                                <div>
                                    {activeCarts.length === 0 ? (
                                        <div className="bg-white rounded-2xl border border-stone-100">
                                            <EmptyCart />
                                        </div>
                                    ) : (
                                        <motion.div
                                            variants={containerVariants}
                                            initial="hidden"
                                            animate="visible"
                                        >
                                            <AnimatePresence mode="popLayout">
                                                {activeCarts.map(item => (
                                                    <CartItem
                                                        key={item._id?.$oid || item._id}
                                                        item={item}
                                                        onRemove={handleRemove}
                                                        onQtyChange={handleQtyChange}
                                                    />
                                                ))}
                                            </AnimatePresence>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Summary sidebar */}
                                <AnimatePresence>
                                    {activeCarts.length > 0 && (
                                        <OrderSummary
                                            carts={activeCarts}
                                            subtotal={subtotal}
                                            totalDelivery={totalDelivery}
                                            grandTotal={grandTotal}
                                            onProceed={handleProceedToCheckout}
                                        />
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ) : (
                        <CheckoutView
                            key="checkout-view"
                            carts={activeCarts}
                            subtotal={subtotal}
                            totalDelivery={totalDelivery}
                            grandTotal={grandTotal}
                            deliveryInfo={deliveryInfo}
                            setDeliveryInfo={setDeliveryInfo}
                            errors={errors}
                            termsAccepted={termsAccepted}
                            setTermsAccepted={setTermsAccepted}
                            onBack={handleBackToCart}
                            onCheckout={handleCheckout}
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default MyCarts;