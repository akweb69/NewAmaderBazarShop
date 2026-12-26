import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiStar } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/MyContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import useWishlist from '../Hooks/useWishlist';

const ProductCard = ({ product }) => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const [currencyRate] = useState(20);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [imgIndex, setImgIndex] = useState(0);

    const { currentUserLoading, currentUser } = useAuth();
    const { wishlist, refetch } = useWishlist(currentUser?.email);
    const navigate = useNavigate();
    const productUrl = `/product/${product?._id || product?.id}`;
    const isInWishlist = isWishlisted || wishlist?.some(item => item.productId === product?._id);

    const handleAddToWishlist = async () => {
        if (!currentUserLoading && !currentUser) {
            return toast.error("Please log in first.");
        }
        const alreadyInWishlist = wishlist?.some(item => item.productId === product?._id);
        if (alreadyInWishlist) return toast.error("Already in wishlist.");

        const wishlistData = {
            productId: product?._id,
            email: currentUser?.email,
            product,
            currencyRate,
        };
        const toastId = toast.loading("Adding...");
        try {
            const response = await axios.post(`${base_url}/wishlist`, wishlistData);
            if (response.status === 200) {
                toast.success("Added to wishlist!", { id: toastId });
                setIsWishlisted(true);
                refetch();
            } else {
                toast.error("Failed.", { id: toastId });
            }
        } catch {
            toast.error("Failed to add to wishlist.", { id: toastId });
        }
    };

    // Skeleton
    if (!product) {
        return (
            <div className="animate-pulse w-full bg-white border border-gray-100 rounded-xl overflow-hidden">
                <div className="bg-gray-100 aspect-square w-full" />
                <div className="p-4 space-y-3">
                    <div className="h-3 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/3" />
                    <div className="h-9 bg-gray-100 rounded-lg w-full mt-4" />
                </div>
            </div>
        );
    }

    const images = product?.main_imgs?.length ? product.main_imgs : ["https://placehold.co/400x400?text=No+Image"];
    const sellPrice = Math.round(product?.sku?.[0]?.sell_price * currencyRate);
    const originalPrice = Math.round(product?.sku?.[0]?.original_price * currencyRate);
    const discount = originalPrice && sellPrice < originalPrice
        ? Math.round(((originalPrice - sellPrice) / originalPrice) * 100)
        : 0;
    const rating = Number(product?.rating || 4.4).toFixed(1);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={() => navigate(productUrl)}
            className="group relative w-full bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-orange-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer"
        >
            {/* IMAGE */}
            <div
                className="relative overflow-hidden bg-gray-50 aspect-[4/3]"
            >
                <AnimatePresence mode="wait">
                    <motion.img
                        key={imgIndex}
                        src={images[imgIndex]}
                        alt={product?.title}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                    />
                </AnimatePresence>

                {/* Discount badge — minimal pill */}
                {discount > 0 && (
                    <span className="absolute top-2.5 left-2.5 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wide">
                        -{discount}%
                    </span>
                )}

                {/* Rating badge — compact corner pill */}
                <span className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-sm text-gray-800 text-[10px] font-semibold px-1.5 py-0.5 rounded-md shadow-sm flex items-center gap-0.5 border border-gray-100">
                    <FiStar className="w-2.5 h-2.5 text-amber-400" style={{ fill: 'currentColor' }} />
                    {rating}
                </span>

                {/* Wishlist */}
                <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleAddToWishlist();
                    }}
                    aria-label="Add to wishlist"
                    className="absolute top-3 right-3 p-2 bg-white border border-gray-200 rounded-full shadow-sm hover:border-red-300 transition-colors duration-200 cursor-pointer"
                >
                    <FiHeart
                        className={`w-3.5 h-3.5 transition-colors duration-200 ${isInWishlist ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}
                        style={isInWishlist ? { fill: 'currentColor' } : {}}
                    />
                </motion.button>

                {/* Multi-image hover dots */}
                {images.length > 1 && (
                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1">
                        {images.slice(0, 4).map((_, i) => (
                            <button
                                key={i}
                                onClick={(e) => e.stopPropagation()}
                                onMouseEnter={() => setImgIndex(i)}
                                onMouseLeave={() => setImgIndex(0)}
                                className={`rounded-full transition-all duration-200 ${imgIndex === i ? 'w-3.5 h-1.5 bg-orange-500' : 'w-1.5 h-1.5 bg-gray-300'}`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* CONTENT */}
            <div className="p-2.5 flex flex-col gap-0.5">

                {/* Category */}
                {product?.main_category && (
                    <p className="text-[9px] font-semibold text-orange-400 uppercase tracking-[0.12em] truncate">
                        {product.main_category}
                    </p>
                )}

                {/* Title */}
                <h2 className="text-xs font-medium text-gray-800 leading-tight line-clamp-2 min-h-[30px]">
                    {product?.title}
                </h2>

                {/* Price */}
                <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-base font-bold text-gray-900">৳{sellPrice}</span>
                    {discount > 0 && (
                        <span className="text-[11px] text-gray-400 line-through">৳{originalPrice}</span>
                    )}
                </div>

                {/* CTA */}
                <Link to={productUrl} className="block w-full mt-1.5" onClick={(e) => e.stopPropagation()}>
                    <motion.div
                        whileHover={{ backgroundColor: '#ea580c' }}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer"
                    >
                        <FiShoppingBag className="w-3 h-3" />
                        Buy Now
                    </motion.div>
                </Link>
            </div>
        </motion.div>
    );
};

export default ProductCard;