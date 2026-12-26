import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiTruck, FiShoppingBag, FiMinus, FiPlus, FiPlay, FiPackage, FiBox, FiInfo, FiArrowRight } from 'react-icons/fi';
import ProductCard from './ProductCard';
import useCategories from '../Hooks/Categories';
import { useAuth } from '../Context/MyContext';
import toast from 'react-hot-toast';
import useCarts from '../Hooks/useCarts';
import useWishlist from '../Hooks/useWishlist';
import ShippingChargeDetails from '../../components/ShippingChargeDetails';

const Prod_Details_Page = () => {
    const params = useParams();
    const productId = params.id;
    const base_url = import.meta.env.VITE_BASE_URL;

    // load user form context --->
    const { currentUser, currentUserLoading } = useAuth();
    const { cartRefetch } = useCarts();
    const { wishlist, refetch: wishlistRefetch } = useWishlist(currentUser?.email);


    const [productDetails, setProductDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [relatedProducts, setRelatedProducts] = useState([]);

    // UI ইন্টারেকশন স্টেট
    const [mainImage, setMainImage] = useState('');
    const [selectedSku, setSelectedSku] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [isPlayingVideo, setIsPlayingVideo] = useState(false);

    // calcutaion sates------->
    const [currencyRate, setCurrencyRate] = useState(20);
    const [deliveryChargePerKg, setDeliveryChargePerKg] = useState(500);
    const [totalDeliveryCharge, setTotalDeliveryCharge] = useState(0);
    const [deliveryChargeMassage, setDeliveryChargeMassage] = useState('');
    const [isProductWeightAvailable, setIsProductWeightAvailable] = useState(false);


    // setDeliveryChargeModal ---.
    const [deliveryChargeModal, setDeliveryChargeModal] = useState(false);

    // --- State & Handlers ---
    const [comment, setComment] = useState("");
    const [rating, setRating] = useState(5); // Default to 5 stars
    const [hoverRating, setHoverRating] = useState(0); // Hover state for star picker
    const [openCommentBox, setOpenCommentBox] = useState(false);

    const handleAddComment = () => {
        setOpenCommentBox(!openCommentBox);
    };

    const handleAddCommentConfirm = async () => {
        const email = currentUser?.email;
        const name = currentUser?.displayName;
        const productId = productDetails?._id;
        const commentTimeAndDate = new Date();

        if (!email || !productId) {
            return toast.error("Please log in to leave a review.");
        }
        if (rating === 0) {
            return toast.error("Please select a star rating");
        }
        if (!comment || comment.length < 5) {
            return toast.error("Comment must be at least 5 characters");
        }

        toast.loading("Adding comment...");
        const commentData = { email, productId, comment, name, rating, commentTimeAndDate };

        try {
            const res = await axios.patch(`${base_url}/comment/${productId}`, commentData);
            if (res) {
                toast.dismiss();
                toast.success("Comment added successfully!");
                setComment(""); // Reset form
                setRating(5);
                setOpenCommentBox(false);
                await loadProductDetails(); // Refetch product details
            }
        } catch (error) {
            toast.dismiss();
            toast.error("Failed to add comment! Try again later.");
        }
    };

    // get all categories by call hook
    const { categories, isLoading, } = useCategories();
    const loadProductDetails = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${base_url}/product/${productId}`);
            if (res.data) {
                const data = res.data;
                setProductDetails(data);

                if (data.sku && data.sku.length > 0) {
                    setSelectedSku(data.sku[0]);
                    setMainImage(data.sku[0].img_url || data.main_imgs[0]);
                } else {
                    setMainImage(data.main_imgs[0]);
                }

                if (data.main_category) {
                    loadRelatedProducts(data.main_category);
                }
            }
        } catch (error) {
            console.error("Error loading product details", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const productCategory = productDetails?.main_category;

        if (!productDetails || !categories || categories.length === 0) return;

        if (!productDetails.product_weight) {
            setIsProductWeightAvailable(false);
            return;
        }

        setIsProductWeightAvailable(true);

        if (productCategory) {
            const category = categories.find(
                (cat) => cat.category_name === productCategory
            );

            if (category) {
                const chargePerKg = Number(category.delivery_charge) || 100;
                const rawWeight = String(productDetails.product_weight || '500');
                const parsedNum = parseFloat(rawWeight.replace(/[^0-9.]/g, '')) || 500;
                const weightInKg = rawWeight.toLowerCase().includes('kg') ? parsedNum : parsedNum / 1000;
                const deliveryCharge = Math.round(chargePerKg * weightInKg);

                setDeliveryChargePerKg(chargePerKg);
                setTotalDeliveryCharge(deliveryCharge);
                setDeliveryChargeMassage(`ডেলিভারি চার্জ ${deliveryCharge} টাকা`);
            }
        }
    }, [productDetails, categories]);

    const loadRelatedProducts = async (category) => {
        try {
            const res = await axios.get(`${base_url}/products?category=${encodeURIComponent(category)}&limit=6`);
            const filtered = (Array.isArray(res.data) ? res.data : res.data.products || [])
                .filter(p => p._id !== productId);
            setRelatedProducts(filtered);
        } catch (error) {
            console.error("Error loading related products", error);
        }
    };

    useEffect(() => {
        if (productId) {
            window.scrollTo({ top: 0, behavior: 'instant' });
            loadProductDetails();
            setQuantity(1);
            setIsPlayingVideo(false); // প্রোডাক্ট চেঞ্জ হলে ভিডিও স্টেট রিসেট
        }
    }, [productId]);

    const existingWishlistItem = wishlist?.find(item => item.productId === productId);
    const isProductWishlisted = isWishlisted || Boolean(existingWishlistItem);

    const handleToggleWishlist = async () => {
        if (!currentUserLoading && !currentUser) {
            return toast.error("Please log in first.");
        }
        try {
            if (existingWishlistItem?._id) {
                await axios.delete(`${base_url}/wishlist/${existingWishlistItem._id}`);
                setIsWishlisted(false);
                toast.success("Removed from wishlist.");
            } else {
                await axios.post(`${base_url}/wishlist`, {
                    productId: productDetails?._id,
                    email: currentUser?.email,
                    product: productDetails,
                    currencyRate,
                });
                setIsWishlisted(true);
                toast.success("Added to wishlist!");
            }
            wishlistRefetch?.();
        } catch {
            toast.error("Failed to update wishlist.");
        }
    };

    const handleVariantClick = (skuItem) => {
        setSelectedSku(skuItem);
        setQuantity(1);
        setIsPlayingVideo(false); // ভেরিয়েন্ট চেঞ্জ হলে ভিডিও বন্ধ
        if (skuItem.img_url) {
            setMainImage(skuItem.img_url);
        }
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center items-center">
                <p className="text-sm font-medium text-gray-400 animate-pulse">Loading premium product setup...</p>
            </div>
        );
    }

    if (!productDetails) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                <p className="text-sm font-medium text-gray-400">Product not found.</p>
            </div>
        );
    }

    // কারেন্ট প্রাইস ক্যালকুলেশন
    const sellPrice = selectedSku ? selectedSku.sell_price * currencyRate : productDetails.sku[0]?.sell_price * currencyRate;
    const originalPrice = selectedSku ? selectedSku.original_price * currencyRate : productDetails.sku[0]?.original_price * currencyRate;



    const currentStock = selectedSku ? selectedSku.stock : 0;
    const discount = originalPrice && sellPrice < originalPrice ? Math.round(((originalPrice - sellPrice) / originalPrice) * 100) : 0;



    // add to cart functionality here--------------->
    const handleAddToCart = async () => {
        // step-1 check user login or not
        if (!currentUserLoading && !currentUser) {
            return toast.error("Please log in first.");
        }

        // step-2 check product stock
        if (currentStock <= 0) {
            return toast.error("Out of stock.");
        }

        // step-3 check product quantity
        if (quantity > currentStock) {
            return toast.error("Out of stock.");
        }
        // product_moq check-->
        if (quantity < productDetails?.product_moq) {
            return toast.error(`Minimum order quantity is ${productDetails.product_moq}`);
        }

        // step-4 check product variant
        if (!selectedSku) {
            return toast.error("Please select a variant.");
        }

        // step-5 add to cart   

        const cartData = {
            userEmail: currentUser?.email,
            cartDate: new Date().toISOString(),
            productId: productDetails._id,
            productName: productDetails.title,
            productImage: mainImage,
            productPrice: sellPrice,
            productQuantity: quantity,
            productMoq: productDetails.product_moq,
            productCategory: productDetails.main_category,
            productSubCategory: productDetails.sub_category || null,
            selectedSku: selectedSku,
            deliveryCharge: totalDeliveryCharge <= 0 ? null : totalDeliveryCharge,

        }

        try {
            const res = await axios.post(`${base_url}/cart`, cartData);

            if (res) {
                toast.success("Product added to cart successfully.");
                cartRefetch();
            }
            else {
                toast.error("Failed to add to cart.");
            }
        } catch (err) {
            console.error("Add to cart error:", err);
            toast.error("Failed to add to cart.");
        }

    }

    return (
        <div className="w-full px-4 py-6 pb-24 md:py-12 bg-white text-gray-900 min-h-screen">

            {/* Main Product Layout Container */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">

                {/* ========================================== */}
                {/* Left Side: Images & Video Section          */}
                {/* ========================================== */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                    {/* Primary Large Media View (Image or Video) */}
                    <div className="w-full aspect-square bg-white rounded-2xl overflow-hidden relative shadow-sm border border-gray-100 group/media">
                        {isPlayingVideo && productDetails.video_url ? (
                            <video
                                src={productDetails.video_url}
                                controls
                                autoPlay
                                className="w-full h-full object-cover"
                                onEnded={() => setIsPlayingVideo(false)}
                            />
                        ) : (
                            <>
                                <img
                                    src={mainImage}
                                    alt={productDetails.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover/media:scale-105"
                                />
                                {/* Video Play Overlay */}
                                {productDetails.video_url && (
                                    <button
                                        onClick={() => setIsPlayingVideo(true)}
                                        className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 group-hover/media:opacity-100 transition-opacity duration-300"
                                    >
                                        <div className="bg-white/90 backdrop-blur-sm p-4 rounded-full shadow-xl hover:scale-110 transition-transform duration-300">
                                            <FiPlay className="text-gray-900 ml-1" size={28} />
                                        </div>
                                    </button>
                                )}
                                {/* Discount Badge on Image */}
                                {discount > 0 && (
                                    <span className="absolute top-4 left-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                        -{discount}% OFF
                                    </span>
                                )}
                            </>
                        )}
                    </div>

                    {/* Horizontal Thumbnails Row */}
                    <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
                        <style>{` .no-scrollbar::-webkit-scrollbar { display: none; } `}</style>
                        {productDetails.main_imgs?.map((img, index) => (
                            <button
                                key={index}
                                onClick={() => { setMainImage(img); setIsPlayingVideo(false); }}
                                className={`w-20 h-20 aspect-square rounded-xl bg-white overflow-hidden flex-shrink-0 transition-all border-2 ${mainImage === img && !isPlayingVideo
                                    ? 'border-gray-900 opacity-100 shadow-md'
                                    : 'border-transparent opacity-60 hover:opacity-100 hover:border-gray-200'
                                    }`}
                            >
                                <img src={img} alt="" className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* ========================================== */}
                {/* Right Side: Product Meta Details           */}
                {/* ========================================== */}
                <div className="lg:col-span-7 flex flex-col gap-6 lg:pt-2">

                    {/* 1. Brand / Shop & Category Info (Showing sub_category) */}
                    <div className="flex items-center gap-3">
                        {productDetails.shop_info?.shop_logo && (
                            <img
                                src={productDetails.shop_info.shop_logo}
                                alt={productDetails.shop_info.shop_name}
                                className="w-8 h-8 rounded-full object-cover ring-2 ring-gray-100"
                            />
                        )}
                        <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-800">
                                {productDetails.shop_info?.shop_name || "Premium Vendor"}
                            </span>
                            <span className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">
                                {productDetails.main_category}
                                {productDetails.sub_category && <span> / {productDetails.sub_category}</span>}
                            </span>
                        </div>
                    </div>

                    {/* 2. Main Title & Social Proof (Showing sell_count) */}
                    <div className="flex flex-col gap-3">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight tracking-tight">
                            {productDetails.title}
                        </h1>
                        {productDetails.sell_count > 0 && (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full w-fit border border-orange-100">
                                <span>🔥</span> {productDetails.sell_count} Sold Globally
                            </div>
                        )}
                    </div>

                    {/* 3. Price Status Area */}
                    <div className="flex items-baseline gap-3 ">
                        <span className="text-3xl font-extrabold text-gray-950">৳{sellPrice}</span>
                        {discount > 0 && (
                            <>
                                <span className="text-lg text-gray-400 line-through font-medium">৳{originalPrice}</span>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Save ৳{originalPrice - sellPrice}</span>
                            </>
                        )}
                    </div>

                    {
                        isProductWeightAvailable && (
                            <div className=" rounded-md bg-white p-4  border border-yellow-500/30">
                                <div className="mb-1 flex items-center gap-2">
                                    <span className="text-sm md:text-md ">
                                        <FiTruck className="text-blue-600" />
                                    </span>
                                    <h3 className="font-semibold text-sm md:text-md text-gray-800">
                                        Shipping Details
                                    </h3>
                                </div>

                                <div className="space-y-0.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Product Weight</span>
                                        <span className="font-semibold">
                                            {String(productDetails?.product_weight || '').replace(/g+m?$/i, '')} gm
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Per KG Charge</span>
                                        <span className="font-semibold text-blue-600">
                                            ৳{deliveryChargePerKg}
                                        </span>
                                    </div>
                                    <div className="py-1 border p-1 flex items-center justify-between border-red-500/30 rounded text-red-500 text-[10px] md:text-xs" >
                                        *** উল্লেখিত পণ্যের ওজন সম্পূর্ণ সঠিক নয়, আনুমানিক মাত্র। বাংলাদেশে আসার পর পণ্যটির প্রকৃত ওজন মেপে শিপিং চার্জ হিসাব করা হবে।  <span
                                            onClick={() => setDeliveryChargeModal(true)}
                                            className="text-xs ml-4 underline flex items-center">বিস্তারিত <FiArrowRight className="text-xs" /></span>

                                    </div>

                                    <div className="h-px mt-2 bg-gray-200" />

                                    <div className="flex justify-between text-base">
                                        <span className="font-semibold text-sm md:text-md">
                                            Shipping Charge
                                        </span>
                                        <span className="font-bold text-orange-600">
                                            ৳{totalDeliveryCharge}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    {!isProductWeightAvailable && (
                        <div className=" rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <div className="flex items-start gap-3">
                                <div className="hidden md:block"> <FiInfo className='text-yellow-500'></FiInfo>  </div>

                                <div className="flex-1">
                                    <h4 className="font-semibold text-xs md:text-sm text-amber-900">
                                        Delivery Charge Information
                                    </h4>

                                    <p className="mt-1 md:text-xs text-[10px] text-amber-800">
                                        এই পণ্যের ওজন বর্তমানে উল্লেখ করা নেই। তাই
                                        সঠিক ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে প্রদর্শন করা
                                        সম্ভব হচ্ছে না।
                                    </p>

                                    <p className="mt-2 md:text-xs text-[10px] text-amber-700">
                                        অর্ডার করার আগে পণ্যের বিস্তারিত দেখে অথবা
                                        আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করে
                                        ডেলিভারি চার্জ সম্পর্কে জেনে নিতে পারেন।
                                    </p>

                                    <button

                                        onClick={() => setDeliveryChargeModal(true)}
                                        type="button"
                                        className="mt-4 rounded-lg bg-amber-600 px-4 py-2 md:text-sm text-xs font-medium text-white transition hover:bg-amber-700"
                                    >
                                        View Delivery Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 4. Wholesale Price Scale (Showing sku_price_scale) */}
                    {(productDetails.sku_price_scale || productDetails.sku_price_scale_original) && (
                        <div className="flex flex-col gap-1 p-4 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Wholesale Price Scale</span>
                            <div className="flex items-baseline gap-2">
                                {productDetails.sku_price_scale && (
                                    <span className="text-sm font-bold text-gray-800">
                                        {Number.isFinite(Number(productDetails.sku_price_scale))
                                            ? `৳${Math.round(Number(productDetails.sku_price_scale) * currencyRate)}`
                                            : productDetails.sku_price_scale}
                                    </span>
                                )}
                                {productDetails.sku_price_scale_original && (
                                    <span className="text-xs text-gray-400 line-through">
                                        {Number.isFinite(Number(productDetails.sku_price_scale_original))
                                            ? `৳${Math.round(Number(productDetails.sku_price_scale_original) * currencyRate)}`
                                            : productDetails.sku_price_scale_original}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 5. Sku Variants Controller (Showing variant specific sell_count & stock) */}
                    {productDetails.sku && productDetails.sku.length > 0 && (
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Select Variant</span>
                                {selectedSku && (
                                    <div className="flex items-center gap-3 text-xs">
                                        {selectedSku.sell_count > 0 && (
                                            <span className="text-orange-600 font-semibold">🔥 {selectedSku.sell_count} sold</span>
                                        )}
                                        {selectedSku.stock > 0 && selectedSku.stock <= 10 && (
                                            <span className="text-rose-500 font-bold">Only {selectedSku.stock} left</span>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {productDetails.sku.map((skuItem, index) => {
                                    const isCurrent = selectedSku?.name === skuItem.name;
                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleVariantClick(skuItem)}
                                            className={`text-xs px-4 py-2.5 rounded-lg font-semibold transition-all border ${isCurrent
                                                ? 'bg-gray-900 text-white border-gray-900 shadow-md scale-105'
                                                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                                                }`}
                                        >
                                            {skuItem.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* 6. MOQ & Weight (Showing product_moq & product_weight) */}
                    <div className="flex flex-wrap gap-3">
                        {productDetails.product_moq && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
                                <FiPackage size={14} className="text-gray-400" />
                                <span>Min. Order: <span className="font-bold text-gray-900">{productDetails.product_moq} pcs</span></span>
                            </div>
                        )}
                        {productDetails.product_weight && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-100 shadow-sm">
                                <FiBox size={14} className="text-gray-400" />
                                <span>Weight: <span className="font-bold text-gray-900">{productDetails.product_weight}</span></span>
                            </div>
                        )}
                    </div>

                    {/* 7. Quantity Selector Counter */}
                    <div className="flex flex-col gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Quantity:</span>
                        <div className="flex items-center border border-gray-200 w-fit rounded-xl bg-white shadow-sm overflow-hidden">
                            <button
                                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                                disabled={currentStock === 0}
                                className="p-3 text-gray-600 hover:bg-gray-50 hover:text-black disabled:opacity-30 transition-colors"
                            >
                                <FiMinus size={14} />
                            </button>
                            <span className="px-6 text-sm font-bold w-12 text-center select-none border-x border-gray-100">{quantity}</span>
                            <button
                                onClick={() => setQuantity(prev => Math.min(currentStock, prev + 1))}
                                disabled={currentStock === 0 || quantity >= currentStock}
                                className="p-3 text-gray-600 hover:bg-gray-50 hover:text-black disabled:opacity-30 transition-colors"
                            >
                                <FiPlus size={14} />
                            </button>
                        </div>
                    </div>

                    {/* 8. Action Call To Actions Buttons Row */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full">
                        <button
                            onClick={() => handleAddToCart()}
                            disabled={currentStock === 0}
                            className="flex-1 bg-white border-2 border-blue-500/40  text-gray-900 py-3.5 px-6 rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-all duration-300 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed hover:bg-blue-600 hover:text-white cursor-pointer"
                        >
                            <FiShoppingCart size={16} /> Add to Cart
                        </button>
                        {/* <button
                            disabled={currentStock === 0}
                            className="flex-1 bg-gray-900 hover:bg-blue-600 text-white py-3.5 px-6 rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-gray-900/20 hover:shadow-blue-600/20 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                        >
                            <FiShoppingBag size={16} /> Buy Now
                        </button> */}
                        <button
                            onClick={handleToggleWishlist}
                            className={`px-5 py-3.5 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${isProductWishlisted
                                ? 'border-rose-200 bg-rose-50 text-rose-600'
                                : 'border-gray-200 hover:bg-gray-50 text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            <FiHeart size={18} className={isProductWishlisted ? 'fill-current' : ''} />
                        </button>
                    </div>

                    {/* 9. Delivery & Assurance Info Block */}
                    {productDetails.delivery_info && (
                        <div className="flex items-start gap-3 bg-gradient-to-r from-blue-50/50 to-white p-4 rounded-xl border border-blue-100/50">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <FiTruck className="text-blue-600" size={18} />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="text-sm font-bold text-gray-800">Fast Delivery</span>
                                <span className="text-xs text-gray-500 leading-relaxed">{productDetails.delivery_info}</span>
                            </div>
                        </div>
                    )}

                    {/* 10. Product Specifications / Properties Meta Panel */}
                    {productDetails.product_props && productDetails.product_props.length > 0 && (
                        <div className="flex flex-col gap-3 pt-2">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Technical Specifications</h3>
                            <div className="flex flex-col border border-gray-100 rounded-xl overflow-hidden bg-white shadow-sm">
                                {productDetails.product_props.map((prop, index) => (
                                    <div
                                        key={index}
                                        className={`flex text-sm py-3.5 px-5 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                                    >
                                        <span className="w-1/3 font-medium text-gray-500">{prop.name}</span>
                                        <span className="w-2/3 font-semibold text-gray-800">{prop.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* comment area----- */}


            <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-8 mt-6 md:mt-10 transition-all duration-300">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
                            Customer Reviews
                        </h2>
                        <span className="text-blue-600 text-blue-600 text-xs md:text-sm font-semibold px-3 py-1 rounded-full">
                            {productDetails?.allComments?.length || 0}
                        </span>
                    </div>

                    <button
                        onClick={handleAddComment}
                        className="group flex items-center justify-center gap-2 bg-blue-600 text-white text-sm md:text-base font-medium px-5 py-2.5 rounded-xl cursor-pointer hover:bg-blue-600 active:scale-95 transition-all duration-200 shadow-sm hover:shadow-md w-full sm:w-auto"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-90 transition-transform duration-300">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        Write a Review
                    </button>
                </div>

                {/* Comment Input Box */}
                {openCommentBox && (
                    <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 md:p-6 mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                        {/* Star Rating Picker */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Your Rating
                            </label>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill={(hoverRating || rating) >= star ? "#F59E0B" : "none"}
                                            stroke={(hoverRating || rating) >= star ? "#F59E0B" : "#D1D5DB"}
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="transition-colors duration-150"
                                        >
                                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                        </svg>
                                    </button>
                                ))}
                                <span className="text-sm font-medium text-gray-600 ml-2">
                                    {hoverRating || rating} / 5
                                </span>
                            </div>
                        </div>

                        <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="comment">
                            Share your experience
                        </label>
                        <textarea
                            id="comment"
                            rows="4"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="What did you like or dislike? How was the quality?"
                            className="w-full text-sm md:text-base text-gray-800 bg-white border border-gray-300 rounded-lg p-3 md:p-4 focus:ring-2 focus:border-blue-500 focus:border-transparent outline-none transition-all duration-200 placeholder:text-gray-400 resize-y"
                        ></textarea>

                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-4">
                            <button
                                onClick={handleAddComment}
                                className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 active:scale-95 transition-all duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddCommentConfirm}
                                className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-600 active:scale-95 transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                                Submit Review
                            </button>
                        </div>
                    </div>
                )}

                {/* Reviews List */}
                <div className="space-y-4">
                    {productDetails?.allComments && productDetails.allComments.length > 0 ? (
                        productDetails.allComments.map((ccc, idx) => (
                            <div
                                key={idx}
                                className="group w-full bg-white border border-gray-100 rounded-xl p-4 md:p-5 hover:bg-blue-600 hover:shadow-md transition-all duration-300"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-3">
                                        {/* Avatar */}
                                        <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-base md:text-lg shadow-sm ring-2 ring-white">
                                            {ccc?.name?.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="flex flex-col">
                                            <span className="text-sm md:text-base font-semibold text-gray-900 group-hover:text-white transition-colors">
                                                {ccc?.name}
                                            </span>
                                            <span className="text-xs text-gray-500 group-hover:text-blue-100 flex items-center gap-1 transition-colors">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect width="20" height="16" x="2" y="4" rx="2" />
                                                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                                </svg>
                                                {ccc?.email}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Rating Stars & Date */}
                                    <div className="flex flex-col sm:items-end gap-1.5 self-start">
                                        {/* Stars Display */}
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <svg
                                                    key={star}
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 24 24"
                                                    fill={star <= (ccc?.rating || 5) ? "#F59E0B" : "none"}
                                                    stroke={star <= (ccc?.rating || 5) ? "#F59E0B" : "#D1D5DB"}
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                </svg>
                                            ))}
                                        </div>

                                        {/* Date Badge */}
                                        {ccc?.commentTimeAndDate && (
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 px-2.5 py-1 rounded-md">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" />
                                                </svg>
                                                {new Date(ccc.commentTimeAndDate).toISOString().slice(0, 10)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Comment Text */}
                                <div className="pl-0 sm:pl-[3.25rem] md:pl-[3.75rem]">
                                    <p className="text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-line border-t border-gray-100 pt-3">
                                        {ccc?.comment}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        /* Empty State */
                        <div className="text-center py-12 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">No reviews yet</h3>
                            <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                Be the first to share your thoughts and help others make informed decisions!
                            </p>
                        </div>
                    )}
                </div>
            </div>
            {/* comment area----- */}



            {/* shipping charge details */}
            {
                deliveryChargeModal && (
                    <div className="fixed inset-0 text-blue-600 backdrop-blur-sm   flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-xl p-6 max-w-5xl w-full">

                            {/* close btn */}
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setDeliveryChargeModal(false)}
                                    className="text-gray-600 hover:text-gray-900 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>

                            <div className="">
                                <ShippingChargeDetails />
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ========================================== */}
            {/* Related Products Showcase Area Grid        */}
            {/* ========================================== */}
            {relatedProducts.length > 0 && (
                <div className="pt-16 md:pt-24 bg-white ">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                            You May Also Like
                        </h2>
                        {/* <Link to="/shop" className="text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider">
                            View All →
                        </Link> */}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-8">
                        {relatedProducts.map((prod) => (
                            <ProductCard key={prod._id} product={prod} />
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
};

export default Prod_Details_Page;