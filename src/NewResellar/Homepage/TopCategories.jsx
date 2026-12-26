import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import useCategories from '../Hooks/Categories';
import { useNavigate } from 'react-router-dom';

const TopCategories = () => {
    const {
        categories = [],
        isLoading,
        isError,
        error,
        refetch,
    } = useCategories();

    const navigate = useNavigate();
    const scrollRef = useRef(null);

    const scrollByStep = (dir) => {
        const el = scrollRef.current;
        if (!el) return;
        const step = Math.max(240, el.clientWidth * 0.75);
        el.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    // 1. Loading State (Skeleton Loader)
    if (isLoading) {
        return (
            <div className="mx-2.5 sm:mx-4 mt-3 sm:mt-4 rounded-2xl bg-white border border-blue-100/60 p-3.5 sm:p-5">
                <div className="h-5 w-40 bg-slate-200 rounded animate-pulse mb-4" />
                <div className="flex gap-3 overflow-hidden">
                    {[...Array(6)].map((_, idx) => (
                        <div key={idx} className="w-[112px] sm:w-[164px] flex-shrink-0 border border-slate-100 rounded-2xl p-2.5 animate-pulse bg-slate-50">
                            <div className="w-full aspect-[4/3] bg-slate-200 rounded-xl mb-2.5" />
                            <div className="h-3.5 bg-slate-200 rounded w-3/4 mx-auto" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // 2. Error State
    if (isError) {
        return (
            <div className="mx-2.5 sm:mx-4 mt-3 sm:mt-4 p-4 flex items-center justify-center">
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-6 text-center max-w-md shadow-sm">
                    <p className="font-semibold mb-2">Failed to load categories</p>
                    <p className="text-sm text-red-600 mb-4">{error?.message || "Something went wrong."}</p>
                    <button
                        onClick={() => refetch()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!categories.length) return null;

    return (
        <section className="mx-2.5 sm:mx-4 mt-3 sm:mt-4 mb-3 sm:mb-4 rounded-2xl bg-white border border-blue-100/60 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.06)] p-3.5 sm:p-5">
            {/* Header Section */}
            <div className="mb-3.5 sm:mb-4 flex items-center justify-between gap-2">
                <div>
                    <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <span className="w-1.5 sm:w-2 h-4 sm:h-5 bg-blue-600 rounded-full inline-block" />
                        Top Categories
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                        Shop by curated collections
                    </p>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => navigate('/category_form_bottom_nav')}
                        className="text-[11px] sm:text-xs font-semibold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-full bg-blue-50/80 hover:bg-blue-100/80 border border-blue-100 transition-colors cursor-pointer"
                    >
                        View All →
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollByStep(-1)}
                        aria-label="Previous categories"
                        className="hidden sm:flex w-8 h-8 rounded-full border border-blue-100 bg-blue-50/60 hover:bg-blue-600 text-blue-600 hover:text-white items-center justify-center transition-colors cursor-pointer"
                    >
                        <HiChevronLeft size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollByStep(1)}
                        aria-label="Next categories"
                        className="hidden sm:flex w-8 h-8 rounded-full border border-blue-100 bg-blue-50/60 hover:bg-blue-600 text-blue-600 hover:text-white items-center justify-center transition-colors cursor-pointer"
                    >
                        <HiChevronRight size={18} />
                    </button>
                </div>
            </div>

            {/* Clean Horizontal Snap Track */}
            <div
                ref={scrollRef}
                className="flex gap-2.5 sm:gap-3.5 overflow-x-auto hide-scrollbar scroll-smooth snap-x snap-mandatory pt-1.5 pb-2 -mt-1.5"
            >
                {categories.map((cat, idx) => {
                    const subCount = Array.isArray(cat?.subcategories) ? cat.subcategories.length : 0;
                    return (
                        <motion.div
                            key={cat?._id || idx}
                            whileHover={{ y: -3 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                                navigate("/category/products", {
                                    state: { cat_name: cat.category_name, subcat_name: null },
                                });
                            }}
                            className="group flex-shrink-0 w-[112px] sm:w-[156px] snap-start bg-white border border-slate-200/80 hover:border-blue-400 rounded-2xl p-2 sm:p-2.5 shadow-xs hover:shadow-md hover:shadow-blue-500/10 transition-all duration-200 cursor-pointer flex flex-col"
                        >
                            {/* Clean Image Frame */}
                            <div className="w-full aspect-[4/3] bg-slate-50 rounded-xl overflow-hidden border border-slate-100 mb-2">
                                {cat?.thumbnail ? (
                                    <img
                                        src={cat.thumbnail}
                                        alt={cat?.category_name || "Category thumbnail"}
                                        loading="lazy"
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-600 font-bold text-lg">
                                        {cat?.category_name?.charAt(0) || "C"}
                                    </div>
                                )}
                            </div>

                            {/* Category Name + Subcategory Count */}
                            <div className="px-0.5 text-center flex-1 flex flex-col justify-between">
                                <h3 className="text-[11px] sm:text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
                                    {cat?.category_name}
                                </h3>
                                {subCount > 0 && (
                                    <p className="text-[10px] text-slate-400 mt-1">
                                        {subCount} collections
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </section>
    );
};

export default TopCategories;
