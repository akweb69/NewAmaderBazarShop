import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiTruck, FiShoppingBag, FiMinus, FiPlus, FiPlay, FiPackage, FiBox } from 'react-icons/fi';
import ProductCard from './ProductCard'; // আপনার তৈরি করা প্রোডাক্ট কার্ড

const Prod_Details_Page = () => {
    const params = useParams();
    const productId = params.id;
    const base_url = import.meta.env.VITE_BASE_URL;

    const [productDetails, setProductDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [relatedProducts, setRelatedProducts] = useState([]);

    // UI ইন্টারেকশন স্টেট
    const [mainImage, setMainImage] = useState('');
    const [selectedSku, setSelectedSku] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [isPlayingVideo, setIsPlayingVideo] = useState(false); // নতুন: ভিডিও প্লেয়ার স্টেট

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
            loadProductDetails();
            setQuantity(1);
            setIsPlayingVideo(false); // প্রোডাক্ট চেঞ্জ হলে ভিডিও স্টেট রিসেট
        }
    }, [productId]);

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
    const sellPrice = selectedSku ? selectedSku.sell_price : productDetails.sku[0]?.sell_price;
    const originalPrice = selectedSku ? selectedSku.original_price : productDetails.sku[0]?.original_price;
    const currentStock = selectedSku ? selectedSku.stock : 0;
    const discount = originalPrice && sellPrice < originalPrice ? Math.round(((originalPrice - sellPrice) / originalPrice) * 100) : 0;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-12 bg-gray-50/30 text-gray-900 min-h-screen">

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
                    <div className="flex items-baseline gap-3 py-2">
                        <span className="text-3xl font-extrabold text-gray-950">৳{sellPrice}</span>
                        {discount > 0 && (
                            <>
                                <span className="text-lg text-gray-400 line-through font-medium">৳{originalPrice}</span>
                                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Save ৳{originalPrice - sellPrice}</span>
                            </>
                        )}
                    </div>

                    {/* 4. Wholesale Price Scale (Showing sku_price_scale) */}
                    {(productDetails.sku_price_scale || productDetails.sku_price_scale_original) && (
                        <div className="flex flex-col gap-1 p-4 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-xl">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Wholesale Price Scale</span>
                            <div className="flex items-baseline gap-2">
                                {productDetails.sku_price_scale && (
                                    <span className="text-sm font-bold text-gray-800">{productDetails.sku_price_scale}</span>
                                )}
                                {productDetails.sku_price_scale_original && (
                                    <span className="text-xs text-gray-400 line-through">{productDetails.sku_price_scale_original}</span>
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
                            disabled={currentStock === 0}
                            className="flex-1 bg-white border-2 border-green-500/40  text-gray-900 py-3.5 px-6 rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-all duration-300 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed hover:bg-green-600 hover:text-white cursor-pointer"
                        >
                            <FiShoppingCart size={16} /> Add to Cart
                        </button>
                        {/* <button
                            disabled={currentStock === 0}
                            className="flex-1 bg-gray-900 hover:bg-green-600 text-white py-3.5 px-6 rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-gray-900/20 hover:shadow-green-600/20 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                        >
                            <FiShoppingBag size={16} /> Buy Now
                        </button> */}
                        <button
                            onClick={() => setIsWishlisted(!isWishlisted)}
                            className={`px-5 py-3.5 rounded-xl border-2 flex items-center justify-center transition-all ${isWishlisted
                                ? 'border-rose-200 bg-rose-50 text-rose-600'
                                : 'border-gray-200 hover:bg-gray-50 text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            <FiHeart size={18} className={isWishlisted ? 'fill-current' : ''} />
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

            {/* ========================================== */}
            {/* Related Products Showcase Area Grid        */}
            {/* ========================================== */}
            {relatedProducts.length > 0 && (
                <div className="pt-16 md:pt-24 mt-16">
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