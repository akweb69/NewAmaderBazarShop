import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    HiOutlineSearch,
    HiOutlineExclamationCircle,
    HiOutlineChevronDown,
    HiOutlineChevronUp,
} from "react-icons/hi";
import ProductCard from "../NewResellar/Homepage/ProductCard";

const LIMIT = 30;

const ImageSearchProductsPage = () => {
    const base_url = import.meta.env.VITE_BASE_URL;

    const { img_url: encodedImgUrl } = useParams();

    const img_url = encodedImgUrl
        ? decodeURIComponent(encodedImgUrl)
        : null;

    const [products, setProducts] = useState([]);
    const [aiResult, setAiResult] = useState(null);
    const [totalFound, setTotalFound] = useState(0);

    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [error, setError] = useState("");
    const [isAiSectionOpen, setIsAiSectionOpen] = useState(true);

    const fetchResults = async (pageNum, append = false) => {
        if (!img_url) return;

        if (append) setLoadingMore(true);
        else setLoading(true);

        setError("");

        try {
            const res = await fetch(
                `${base_url}/image_url_to_text_then_search_product`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        img_url,
                        page: pageNum,
                        limit: LIMIT,
                    }),
                }
            );

            const data = await res.json();

            if (!data.success) {
                throw new Error(data.message || "Image Search Failed");
            }

            setAiResult(data.ai || null);

            setProducts((prev) =>
                append
                    ? [...prev, ...(data.products || [])]
                    : data.products || []
            );

            setTotalFound(data.totalFound || 0);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        setPage(1);
        fetchResults(1, false);
    }, [img_url]);

    const handleLoadMore = () => {
        const next = page + 1;
        setPage(next);
        fetchResults(next, true);
    };

    if (!img_url) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 bg-white">
                <div className="max-w-md">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                        <HiOutlineExclamationCircle
                            size={32}
                            className="text-gray-400"
                        />
                    </div>

                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                        ছবি পাওয়া যায়নি
                    </h2>

                    <p className="text-gray-600 mb-6">
                        অনুগ্রহ করে একটি ছবি নির্বাচন করুন
                    </p>

                    <Link
                        to="/"
                        className="inline-flex items-center px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
                    >
                        হোমে ফিরে যান
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

                {/* AI Image Search Section - Collapsible */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
                    <button
                        onClick={() => setIsAiSectionOpen(!isAiSectionOpen)}
                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                                <HiOutlineSearch className="text-blue-600" size={20} />
                            </div>
                            <div className="text-left">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    AI Image Search
                                </h2>
                                {!loading && aiResult && (
                                    <p className="text-sm text-gray-500 mt-0.5">
                                        {totalFound} টি প্রোডাক্ট পাওয়া গেছে
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <img
                                src={img_url}
                                alt=""
                                className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                            />
                            {isAiSectionOpen ? (
                                <HiOutlineChevronUp className="text-gray-400" size={20} />
                            ) : (
                                <HiOutlineChevronDown className="text-gray-400" size={20} />
                            )}
                        </div>
                    </button>

                    <AnimatePresence>
                        {isAiSectionOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className="px-6 pb-6 border-t border-gray-100">
                                    {loading ? (
                                        <div className="py-8 flex items-center justify-center">
                                            <div className="flex items-center gap-3 text-gray-600">
                                                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                                <span>Analyzing image...</span>
                                            </div>
                                        </div>
                                    ) : (
                                        aiResult && (
                                            <div className="pt-4">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                                    <div className="bg-gray-50 rounded-lg p-4">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                            Product
                                                        </span>
                                                        <p className="text-gray-900 font-medium mt-1">
                                                            {aiResult.product_name || "-"}
                                                        </p>
                                                    </div>

                                                    <div className="bg-gray-50 rounded-lg p-4">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                            Brand
                                                        </span>
                                                        <p className="text-gray-900 font-medium mt-1">
                                                            {aiResult.brand || "-"}
                                                        </p>
                                                    </div>

                                                    <div className="bg-gray-50 rounded-lg p-4">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                            Category
                                                        </span>
                                                        <p className="text-gray-900 font-medium mt-1">
                                                            {aiResult.category || "-"}
                                                        </p>
                                                    </div>

                                                    <div className="bg-gray-50 rounded-lg p-4">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                            Model
                                                        </span>
                                                        <p className="text-gray-900 font-medium mt-1">
                                                            {aiResult.model || "-"}
                                                        </p>
                                                    </div>
                                                </div>

                                                {aiResult.detected_text && (
                                                    <div className="mb-4">
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                            Detected Text
                                                        </span>
                                                        <p className="text-gray-700 mt-1 bg-gray-50 rounded-lg p-3">
                                                            {aiResult.detected_text}
                                                        </p>
                                                    </div>
                                                )}

                                                {aiResult.keywords?.length > 0 && (
                                                    <div>
                                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                                                            Search Keywords
                                                        </span>
                                                        <div className="flex flex-wrap gap-2">
                                                            {aiResult.keywords.map((item, i) => (
                                                                <span
                                                                    key={i}
                                                                    className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-md text-sm font-medium border border-blue-100"
                                                                >
                                                                    {item}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Loading Skeleton */}
                {loading && (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                            >
                                <div className="aspect-square bg-gray-100 animate-pulse" />
                                <div className="p-3 space-y-2">
                                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                    <div className="h-3 bg-gray-100 rounded animate-pulse w-2/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
                            <HiOutlineExclamationCircle
                                size={32}
                                className="text-red-500"
                            />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Error Occurred
                        </h3>
                        <p className="text-gray-600">{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && products.length === 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                            <HiOutlineSearch
                                size={32}
                                className="text-gray-400"
                            />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            No Products Found
                        </h3>
                        <p className="text-gray-600">
                            কোনো Product পাওয়া যায়নি
                        </p>
                    </div>
                )}

                {/* Products Grid */}
                {!loading && !error && products.length > 0 && (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {products.map((product, idx) => (
                                <motion.div
                                    key={product._id || idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ProductCard product={product} />
                                </motion.div>
                            ))}
                        </div>

                        {products.length >= page * LIMIT && (
                            <div className="flex justify-center mt-8">
                                <button
                                    onClick={handleLoadMore}
                                    disabled={loadingMore}
                                    className="px-8 py-3 rounded-lg bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loadingMore ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
                                            লোড হচ্ছে...
                                        </span>
                                    ) : (
                                        "আরও দেখুন"
                                    )}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ImageSearchProductsPage;