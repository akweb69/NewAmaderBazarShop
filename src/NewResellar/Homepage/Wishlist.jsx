import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
    FiTrash2,
    FiShoppingCart,
    FiGrid,
    FiList,
    FiHeart,
    FiPackage,
    FiTag,
    FiTruck,
    FiLogIn,
    FiAlertCircle,
} from 'react-icons/fi';
import { useAuth } from '../Context/MyContext';
import useWishlist from '../Hooks/useWishlist';
import useCarts from '../Hooks/useCarts';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const Wishlist = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const { currentUserLoading, currentUser } = useAuth();
    const navigate = useNavigate();
    const {
        wishlist,
        isLoading: loadingWishlist,
        refetch,
    } = useWishlist(currentUser?.email);
    const { cartRefetch } = useCarts();

    const [view, setView] = useState('grid');
    const [deletingId, setDeletingId] = useState(null);

    const handleDelete = async (id) => {
        setDeletingId(id);
        try {
            await axios.delete(`${base_url}/wishlist/${id}`);
            toast.success('Removed from wishlist');
            refetch();
        } catch {
            toast.error('Failed to remove');
        } finally {
            setDeletingId(null);
        }
    };

    const handleAddToCart = async (item) => {
        if (!currentUser) {
            navigate('/signin');
            return;
        }
        const product = item?.product || item;
        const rate = item?.currencyRate || 20;
        const sku = product?.sku?.[0] || {};
        const cartData = {
            productId: product?._id,
            productTitle: product?.title,
            productPrice: Math.round((sku.sell_price || 0) * rate),
            productImage: product?.main_imgs?.[0] || '',
            productQuantity: product?.moq || 1,
            productMoq: product?.moq || 1,
            userEmail: currentUser?.email,
            productCategory: product?.main_category || null,
            productSubCategory: product?.sub_category || null,
            selectedSku: sku,
            deliveryCharge: null,
        };
        try {
            await axios.post(`${base_url}/cart`, cartData);
            toast.success('Added to cart');
            cartRefetch?.();
        } catch {
            toast.error('Failed to add to cart');
        }
    };

    /* ---------- Loading skeleton ---------- */
    if (currentUserLoading || loadingWishlist) {
        return (
            <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
                <div className="animate-pulse space-y-6">
                    {/* Header skeleton */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-2">
                            <div className="h-8 bg-gray-100 rounded-lg w-48" />
                            <div className="h-4 bg-gray-100 rounded w-32" />
                        </div>
                        <div className="h-10 bg-gray-100 rounded-xl w-32" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                                <div className="aspect-square bg-gray-100" />
                                <div className="p-4 space-y-3">
                                    <div className="h-3 bg-gray-100 rounded w-1/3" />
                                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                                    <div className="h-8 bg-gray-100 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    /* ---------- Not logged in ---------- */
    if (!currentUser) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto px-4 py-24 text-center"
            >
                <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
                    className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 mb-6"
                >
                    <FiLogIn className="text-4xl text-blue-600" />
                </motion.div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">
                    Please sign in to view your wishlist
                </h2>
                <p className="text-gray-500 mb-8">
                    Save your favorite items and access them anytime, anywhere.
                </p>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                    <Link
                        to="/signin"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 text-white font-medium hover:bg-gray-800 transition"
                    >
                        <FiLogIn /> Sign In
                    </Link>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition"
                    >
                        <FiPackage /> Continue Shopping
                    </Link>
                </div>
            </motion.div>
        );
    }

    /* ---------- Empty state ---------- */
    if (!wishlist || wishlist.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto px-4 py-24 text-center"
            >
                <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-rose-50 to-pink-100 mb-6"
                >
                    <FiHeart className="text-4xl text-rose-500" />
                </motion.div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">
                    Your wishlist is empty
                </h2>
                <p className="text-gray-500 mb-8">
                    Save your favorite items here and grab them whenever you're ready.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-900 text-white font-medium hover:bg-gray-800 transition"
                >
                    <FiPackage /> Start Shopping
                </Link>
            </motion.div>
        );
    }

    return (
        <LayoutGroup>
            <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                >
                    <div>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
                            My Wishlist
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
                        </p>
                    </div>

                    {/* View Toggle */}
                    <div className="inline-flex items-center p-1 bg-gray-100 rounded-xl self-start sm:self-auto">
                        <button
                            onClick={() => setView('grid')}
                            className={`relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${view === 'grid' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {view === 'grid' && (
                                <motion.div
                                    layoutId="view-bg"
                                    className="absolute inset-0 bg-white rounded-lg shadow-sm"
                                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                />
                            )}
                            <FiGrid className="relative" />
                            <span className="relative">Grid</span>
                        </button>
                        <button
                            onClick={() => setView('list')}
                            className={`relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${view === 'list' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {view === 'list' && (
                                <motion.div
                                    layoutId="view-bg"
                                    className="absolute inset-0 bg-white rounded-lg shadow-sm"
                                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                />
                            )}
                            <FiList className="relative" />
                            <span className="relative">List</span>
                        </button>
                    </div>
                </motion.div>

                {/* Items */}
                <AnimatePresence mode="popLayout">
                    {view === 'grid' ? (
                        <motion.div
                            key="grid"
                            layout
                            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4"
                        >
                            {wishlist.map((item, idx) => (
                                <GridCard
                                    key={item._id}
                                    item={item}
                                    index={idx}
                                    isDeleting={deletingId === item._id}
                                    onDelete={() => handleDelete(item._id)}
                                    onAddToCart={() => handleAddToCart(item.product)}
                                />
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div key="list" layout className="flex flex-col gap-4">
                            {wishlist.map((item, idx) => (
                                <ListRow
                                    key={item._id}
                                    item={item}
                                    index={idx}
                                    isDeleting={deletingId === item._id}
                                    onDelete={() => handleDelete(item._id)}
                                    onAddToCart={() => handleAddToCart(item.product)}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </LayoutGroup>
    );
};

/* ---------------- Grid Card ---------------- */
const GridCard = ({ item, index, isDeleting, onDelete, onAddToCart }) => {
    const product = item.product;
    const rate = item.currencyRate || 20;
    const price = Math.round((product?.sku?.[0]?.sell_price || 0) * rate);
    const original = Math.round((product?.sku?.[0]?.original_price || 0) * rate);
    const stock = product?.sku?.[0]?.stock;
    const discount = original > price ? Math.round(((original - price) / original) * 100) : 0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            whileHover={{ y: -4 }}
            className={`group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 ${isDeleting ? 'opacity-50 pointer-events-none' : ''
                }`}
        >
            {/* Image */}
            <div className="relative aspect-square bg-gray-50 overflow-hidden">
                <motion.img
                    src={product?.main_imgs?.[0]}
                    alt={product?.title}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full object-cover"
                />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {discount > 0 && (
                        <span className="px-2 py-0.5 text-xs font-semibold bg-rose-500 text-white rounded-full">
                            -{discount}%
                        </span>
                    )}
                    {stock < 10 && stock > 0 && (
                        <span className="px-2 py-0.5 text-xs font-semibold bg-amber-500 text-white rounded-full">
                            Low stock
                        </span>
                    )}
                </div>

                {/* Delete btn */}
                <button
                    onClick={onDelete}
                    disabled={isDeleting}
                    className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-full shadow-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition hover:bg-rose-500 hover:text-white text-gray-700 disabled:opacity-100"
                    aria-label="Remove"
                >
                    {isDeleting ? (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                            className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full"
                        />
                    ) : (
                        <FiTrash2 size={15} />
                    )}
                </button>
            </div>

            {/* Info */}
            <div className="p-4">
                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-1">
                    {product?.sub_category || product?.main_category}
                </p>
                <h3 className="font-medium text-gray-900 line-clamp-1 mb-1">
                    {product?.title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-1 mb-3">
                    {product?.shop_info?.shop_name}
                </p>

                <div className="flex items-end justify-between">
                    <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-gray-900">৳{price}</span>
                        {discount > 0 && (
                            <span className="text-xs text-gray-400 line-through">৳{original}</span>
                        )}
                    </div>
                    <motion.button
                        whileTap={{ scale: 0.92 }}
                        onClick={onAddToCart}
                        className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition"
                    >
                        <FiShoppingCart size={13} />
                        Add
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};

/* ---------------- List Row ---------------- */
const ListRow = ({ item, index, isDeleting, onDelete, onAddToCart }) => {
    const product = item.product;
    const price = product?.sku?.[0]?.sell_price;
    const original = product?.sku?.[0]?.original_price;
    const stock = product?.sku?.[0]?.stock;
    const discount = original > price ? Math.round(((original - price) / original) * 100) : 0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.05 }}
            className={`group bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all overflow-hidden ${isDeleting ? 'opacity-50 pointer-events-none' : ''
                }`}
        >
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 sm:p-5">
                {/* Image */}
                <div className="relative w-full sm:w-36 md:w-44 aspect-square sm:aspect-auto sm:h-36 md:h-44 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                    <img
                        src={product?.main_imgs?.[0]}
                        alt={product?.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    {discount > 0 && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold bg-rose-500 text-white rounded-full">
                            -{discount}%
                        </span>
                    )}
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-medium">
                                {product?.sub_category || product?.main_category}
                            </p>
                            <h3 className="font-semibold text-gray-900 text-base sm:text-lg mt-0.5 truncate">
                                {product?.title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 flex-wrap">
                                <span className="flex items-center gap-1">
                                    <FiPackage size={12} /> {product?.shop_info?.shop_name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <FiTruck size={12} /> {product?.delivery_info || 'Fast delivery'}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={onDelete}
                            disabled={isDeleting}
                            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition disabled:opacity-50"
                            aria-label="Remove"
                        >
                            {isDeleting ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                                    className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full"
                                />
                            ) : (
                                <FiTrash2 size={16} />
                            )}
                        </button>
                    </div>

                    {/* Properties */}
                    <div className="hidden md:flex flex-wrap gap-2 mt-3">
                        {product?.product_props?.slice(0, 3).map((p, i) => (
                            <span
                                key={i}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 text-gray-600 text-xs rounded-md"
                            >
                                <FiTag size={10} />
                                <span className="font-medium">{p.name}:</span> {p.value}
                            </span>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-auto pt-4">
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl font-bold text-gray-900">৳{price}</span>
                                {discount > 0 && (
                                    <span className="text-sm text-gray-400 line-through">৳{original}</span>
                                )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {stock > 0 ? (
                                    <span
                                        className={
                                            stock < 10 ? 'text-amber-600 font-medium' : 'text-blue-600'
                                        }
                                    >
                                        {stock} in stock
                                    </span>
                                ) : (
                                    <span className="text-rose-600 font-medium">Out of stock</span>
                                )}
                            </p>
                        </div>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={onAddToCart}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-xl transition"
                        >
                            <FiShoppingCart size={15} />
                            <span className="hidden sm:inline">Add to Cart</span>
                            <span className="sm:hidden">Add</span>
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Wishlist;