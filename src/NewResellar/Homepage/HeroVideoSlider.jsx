import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { HiX, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { BsPlayFill, BsCameraVideoFill } from 'react-icons/bs';
import Loader from '../../Loader/Loader';

// ── YouTube embed URL ─────────────────────────────────────────────────────────
const getEmbedUrl = (url) => {
    if (!url) return null;
    const patterns = [
        /youtu\.be\/([^?&\s]+)/,
        /youtube\.com\/watch\?v=([^?&\s]+)/,
        /youtube\.com\/embed\/([^?&\s]+)/,
    ];
    for (const re of patterns) {
        const m = url.match(re);
        if (m) return `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`;
    }
    return null;
};

// ── Responsive visible count ──────────────────────────────────────────────────
const useVisibleCount = () => {
    const getCount = () => {
        if (typeof window === 'undefined') return 3;
        if (window.innerWidth < 640) return 1;
        if (window.innerWidth < 1024) return 2;
        return 3;
    };
    const [count, setCount] = useState(getCount);
    useEffect(() => {
        const onResize = () => setCount(getCount());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);
    return count;
};

// ── Video Modal ───────────────────────────────────────────────────────────────
const VideoModal = ({ item, onClose }) => {
    const embedUrl = item ? getEmbedUrl(item.video_link) : null;

    useEffect(() => {
        if (!item) return;
        const fn = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [item, onClose]);

    return (
        <AnimatePresence>
            {item && (
                <motion.div
                    className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                >
                    <div
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                        onClick={onClose}
                    />

                    <motion.div
                        className="relative z-10 w-full max-w-3xl rounded-2xl overflow-hidden border border-blue-200/40 shadow-2xl bg-white"
                        initial={{ scale: 0.92, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.92, y: 20, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-100">
                            <p className="text-slate-900 font-semibold text-sm truncate pr-4">{item.title}</p>
                            <motion.button
                                onClick={onClose}
                                whileHover={{ scale: 1.08 }}
                                whileTap={{ scale: 0.92 }}
                                className="flex-shrink-0 w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Close video"
                            >
                                <HiX size={16} />
                            </motion.button>
                        </div>

                        <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
                            {embedUrl ? (
                                <iframe
                                    src={embedUrl}
                                    title={item.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="absolute inset-0 w-full h-full"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-red-500 text-sm">
                                    Invalid video URL
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// ── Modern Animated Light-Theme Carousel ──────────────────────────────────────
const HeroVideoSlider = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const visibleCount = useVisibleCount();

    const [sliders, setSliders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeIdx, setActiveIdx] = useState(0);
    const [direction, setDirection] = useState(1);
    const [paused, setPaused] = useState(false);
    const [modalItem, setModalItem] = useState(null);
    const touchX = useRef(null);

    const fetchSliders = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } = await axios.get(`${base_url}/video`);
            setSliders(Array.isArray(data) ? data : []);
            setActiveIdx(0);
        } catch (err) {
            console.error(err);
            setError('Failed to load videos.');
        } finally {
            setLoading(false);
        }
    }, [base_url]);

    useEffect(() => { fetchSliders(); }, [fetchSliders]);

    const goNext = useCallback(() => {
        if (sliders.length <= 1) return;
        setDirection(1);
        setActiveIdx((i) => (i + 1) % sliders.length);
    }, [sliders.length]);

    const goPrev = useCallback(() => {
        if (sliders.length <= 1) return;
        setDirection(-1);
        setActiveIdx((i) => (i - 1 + sliders.length) % sliders.length);
    }, [sliders.length]);

    // Auto-advance carousel
    useEffect(() => {
        if (sliders.length <= 1 || paused || modalItem) return;
        const id = setInterval(goNext, 4500);
        return () => clearInterval(id);
    }, [sliders.length, paused, modalItem, goNext]);

    const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
    const onTouchEnd = (e) => {
        if (touchX.current === null) return;
        const diff = touchX.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 36) diff > 0 ? goNext() : goPrev();
        touchX.current = null;
    };

    if (loading) return <Loader />;

    if (error) return (
        <div className="mx-2.5 sm:mx-4 mt-3 sm:mt-4 rounded-2xl bg-white border border-blue-100/60 p-6 flex flex-col items-center justify-center gap-3">
            <p className="text-red-500 text-sm">{error}</p>
            <button onClick={fetchSliders}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors">
                Retry
            </button>
        </div>
    );

    if (!sliders.length) return null;

    // Build visible slice wrapping around cleanly
    const count = Math.min(visibleCount, sliders.length);
    const visibleItems = Array.from({ length: count }, (_, offset) => {
        const idx = (activeIdx + offset) % sliders.length;
        return { item: sliders[idx], idx };
    });

    const slideVariants = {
        enter: (dir) => ({ opacity: 0, x: dir > 0 ? 36 : -36, scale: 0.97 }),
        center: { opacity: 1, x: 0, scale: 1 },
        exit: (dir) => ({ opacity: 0, x: dir > 0 ? -36 : 36, scale: 0.97 }),
    };

    return (
        <>
            <VideoModal item={modalItem} onClose={() => setModalItem(null)} />

            <section
                className="mx-2.5 sm:mx-4 mt-3 sm:mt-4 rounded-2xl bg-white text-slate-900 border border-blue-100/60 shadow-[0_4px_20px_-4px_rgba(37,99,235,0.06)] p-3.5 sm:p-5 overflow-hidden"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
            >
                {/* Clean Header */}
                <div className="mb-3.5 sm:mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                            <BsCameraVideoFill size={15} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                                Featured Videos
                            </h2>
                            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                                Product demos &amp; highlights
                            </p>
                        </div>
                    </div>

                    {sliders.length > 1 && (
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                                type="button"
                                onClick={goPrev}
                                aria-label="Previous slide"
                                className="w-8 h-8 rounded-full border border-blue-100 bg-blue-50/70 hover:bg-blue-600 text-blue-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <HiChevronLeft size={18} />
                            </button>
                            <button
                                type="button"
                                onClick={goNext}
                                aria-label="Next slide"
                                className="w-8 h-8 rounded-full border border-blue-100 bg-blue-50/70 hover:bg-blue-600 text-blue-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <HiChevronRight size={18} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Animated Carousel Grid */}
                <div className="relative overflow-hidden py-1">
                    <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                            key={`${activeIdx}-${count}`}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
                        >
                            {visibleItems.map(({ item, idx }) => (
                                <motion.div
                                    key={item?._id || idx}
                                    whileHover={{ y: -4 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setModalItem(item)}
                                    className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 shadow-xs hover:shadow-lg hover:shadow-blue-500/10 overflow-hidden transition-all duration-300 cursor-pointer flex flex-col"
                                >
                                    {/* 16:9 Thumbnail */}
                                    <div className="relative w-full aspect-video bg-slate-100 overflow-hidden">
                                        <img
                                            src={item.thumbnail}
                                            alt={item.title || 'Featured Video'}
                                            draggable={false}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            onError={(e) => { e.target.src = 'https://placehold.co/480x270/f1f5f9/2563eb?text=Video'; }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />

                                        {/* Top-left Video pill */}
                                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-semibold tracking-wide shadow-sm">
                                            VIDEO
                                        </span>

                                        {/* Center animated play button */}
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-12 h-12 rounded-full bg-white/95 group-hover:bg-blue-600 text-blue-600 group-hover:text-white shadow-lg ring-4 ring-white/40 flex items-center justify-center transition-all duration-200 group-hover:scale-110">
                                                <BsPlayFill size={22} className="ml-0.5" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Clean White Card Footer */}
                                    <div className="p-3 flex items-center justify-between gap-2 bg-white">
                                        <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                                            {item.title}
                                        </p>
                                        <span className="flex-shrink-0 text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                                            Play
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Animated Pagination Dots */}
                {sliders.length > 1 && (
                    <div className="mt-3 flex items-center justify-center gap-1.5">
                        {sliders.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-label={`Go to video ${i + 1}`}
                                onClick={() => {
                                    setDirection(i >= activeIdx ? 1 : -1);
                                    setActiveIdx(i);
                                }}
                                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                    i === activeIdx
                                        ? 'w-6 bg-blue-600'
                                        : 'w-1.5 bg-blue-200 hover:bg-blue-400'
                                }`}
                            />
                        ))}
                    </div>
                )}
            </section>
        </>
    );
};

export default HeroVideoSlider;
