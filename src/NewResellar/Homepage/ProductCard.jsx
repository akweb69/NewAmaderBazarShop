import React from 'react';
import { FiHeart, FiShoppingBag } from 'react-icons/fi'; // Added FiShoppingBag for the button
import { Link } from 'react-router-dom';
import { useAuth } from '../Context/MyContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import useWishlist from '../Hooks/useWishlist';

const ProductCard = ({ product }) => {

    const base_url = import.meta.env.VITE_BASE_URL;
    const { currentUserLoading, currentUser } = useAuth();
    const { wishlist,
        isLoading,
        refetch, } = useWishlist(currentUser?.email);



    const handleAddToWishlist = async () => {
        toast.loading("Adding to wishlist...");
        // check user
        if (!currentUserLoading && !currentUser) {
            toast.dismiss();
            return toast.error("Please log in to add items to your wishlist.");
        }
        else if (!currentUserLoading && currentUser) {
            const wishlistData = {
                productId: product?._id,
                email: currentUser?.email,
                product: product,
            }
            // step-1 check if the item is already in the wishlist
            const alreadyInWishlist = wishlist?.some(item => item.productId === product?._id);
            if (alreadyInWishlist) {
                toast.dismiss();
                return toast.error("Item already in wishlist.");
            }
            const response = await axios.post(`${base_url}/wishlist`, wishlistData);
            // refetch the wishlist--->
            if (response.status === 200) {
                toast.dismiss();
                toast.success("Item added to wishlist!");
                refetch();
            }
            else {
                toast.dismiss();
                toast.error("Failed to add item to wishlist.");
            }

        }
    }










    // Skeleton Loader (Updated to match the new modern card design)
    if (!product) {
        return (
            <div className="animate-pulse bg-white rounded-2xl border border-gray-100 overflow-hidden w-full">
                <div className="bg-gray-200 aspect-square w-full"></div>
                <div className="p-4 flex flex-col gap-3">
                    <div className="h-4 bg-gray-200 rounded-full w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded-full w-1/2"></div>
                    <div className="h-10 bg-gray-200 rounded-xl w-full mt-2"></div>
                </div>
            </div>
        );
    }

    // Extracting data from props
    const sellPrice = product?.sku?.[0]?.sell_price;
    const originalPrice = product?.sku?.[0]?.original_price;

    // Calculating discount percentage
    const discount = originalPrice && sellPrice < originalPrice
        ? Math.round(((originalPrice - sellPrice) / originalPrice) * 100)
        : 0;

    return (
        <div className="group bg-white rounded-md border border-gray-100  hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden w-full">

            {/* --- IMAGE AREA --- */}
            <div className="relative aspect-square max-h-full overflow-hidden bg-gray-50">
                {/* Product Image with enhanced zoom */}
                <img
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    src={product?.main_imgs?.[0] || "https://placehold.co/400x400?text=Product"}
                    alt={product?.title}
                />

                {/* Subtle gradient overlay on hover for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Modern Gradient Discount Badge */}
                {discount > 0 && (
                    <span className="absolute top-2 left-2 z-10 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[8px] font-bold px-2 py-1 rounded-full shadow-lg tracking-wide">
                        -{discount}% OFF
                    </span>
                )}

                {/* Floating Wishlist Button (Moved to top-right for modern look) */}
                <button
                    onClick={() => handleAddToWishlist()}
                    type="button"
                    aria-label="Add to wishlist"
                    className="absolute top-2 right-2 z-10 bg-white/90 backdrop-blur-sm p-1 rounded-full shadow-md hover:bg-red-50 hover:scale-110 transition-all duration-300 group/heart cursor-pointer"
                // onClick={() => handleToggleWishlist(product?._id || product?.id)} 
                >
                    <FiHeart className="w-3 h-3 text-gray-600 group-hover/heart:text-red-500 transition-colors" />
                </button>
            </div>

            {/* --- CONTENT AREA --- */}
            <div className="p-2 flex flex-col gap-1">

                {/* Product Title */}
                <h2 className="text-sm font-semibold text-gray-800 line-clamp-2 min-h-[40px] leading-snug group-hover:text-green-600 transition-colors">
                    {product?.title}
                </h2>

                {/* Price Section */}
                <div className="flex items-baseline gap-2 mt-auto">
                    <span className="text-xl font-bold text-gray-900">
                        ৳{sellPrice}
                    </span>
                    {discount > 0 && (
                        <span className="text-sm text-gray-400 line-through font-normal">
                            ৳{originalPrice}
                        </span>
                    )}
                </div>

                {/* Modern CTA Button with Icon */}
                <Link
                    to={`/product/${product?._id || product?.id}`}
                    className="w-full py-2 bg-gray-900 hover:bg-green-500 text-white text-xs font-semibold rounded transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-green-200"
                >
                    <FiShoppingBag className="w-4 h-4" />
                    Buy Now
                </Link>

            </div>
        </div>
    );
};

export default ProductCard;