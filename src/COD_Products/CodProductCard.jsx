import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CodProductCard = ({ cod_product }) => {
    const [imgError, setImgError] = useState(false);
    const [hovered, setHovered] = useState(false);

    if (!cod_product) return null;

    const {
        _id,
        title,
        description,
        price,
        originalPrice,
        stock,
        thumbnail,
        colors = [],
        sizes = [],
        delivery_Charge,
    } = cod_product;

    const discount = originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : null;

    const isOutOfStock = stock <= 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            className="group relative bg-white rounded-2xl h-full overflow-hidden flex flex-col"
            style={{
                boxShadow: hovered
                    ? '0 20px 60px rgba(22, 163, 74, 0.15), 0 4px 16px rgba(0,0,0,0.08)'
                    : '0 2px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
                transition: 'box-shadow 0.3s ease',
                border: '1px solid rgba(22, 163, 74, 0.12)',
            }}
        >
            {/* Image Container */}
            <Link to={`/cod-product/${_id}`} className="block relative overflow-hidden bg-gray-50" style={{ aspectRatio: '4/3' }}>
                {!imgError && thumbnail ? (
                    <motion.img
                        src={thumbnail}
                        alt={title}
                        onError={() => setImgError(true)}
                        animate={{ scale: hovered ? 1.07 : 1 }}
                        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-green-50">
                        <svg className="w-12 h-12 text-green-200" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M4 5h13l3 5-13 0zM4 10h16v9H4z" opacity="0.4" />
                            <path d="M4 5h13l3 5H4z" />
                        </svg>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {discount && (
                        <span className="px-2 py-0.5 text-xs font-bold text-white rounded-full"
                            style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                            -{discount}%
                        </span>
                    )}
                    {isOutOfStock && (
                        <span className="px-2 py-0.5 text-xs font-semibold bg-red-500 text-white rounded-full">
                            Out of Stock
                        </span>
                    )}
                </div>

                {/* COD Badge */}
                <div className="absolute top-3 right-3">
                    <span className="px-2 py-0.5 text-xs font-bold text-green-700 bg-green-100 border border-green-200 rounded-full">
                        COD
                    </span>
                </div>

                {/* Hover overlay */}
                <motion.div
                    animate={{ opacity: hovered ? 1 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ background: 'rgba(22, 163, 74, 0.08)' }}
                >
                    <motion.div
                        animate={{ scale: hovered ? 1 : 0.85, opacity: hovered ? 1 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl"
                        style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', boxShadow: '0 4px 16px rgba(22,163,74,0.4)' }}
                    >
                        View Details →
                    </motion.div>
                </motion.div>
            </Link>

            {/* Content */}
            <div className="p-4 flex flex-col gap-3 flex-1">
                {/* Title */}
                <div>
                    <Link to={`/cod-product/${_id}`}>
                        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 hover:text-green-700 transition-colors"
                            style={{ fontFamily: "'Outfit', sans-serif" }}>
                            {title.length > 50 ? `${title.slice(0, 50)}...` : title}
                        </h3>
                    </Link>
                    {description && (
                        <p className="text-gray-400 text-xs mt-1 line-clamp-2 leading-relaxed">{description}</p>
                    )}
                </div>

                {/* Colors & Sizes chips */}
                {/* <div className="flex flex-col gap-1.5">
                    {colors.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                            {colors.slice(0, 4).map((c, i) => (
                                <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full border border-gray-200">
                                    {c}
                                </span>
                            ))}
                            {colors.length > 4 && (
                                <span className="text-xs px-2 py-0.5 text-green-600 font-medium">+{colors.length - 4}</span>
                            )}
                        </div>
                    )}
                    {sizes.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                            {sizes.slice(0, 5).map((s, i) => s.name && (
                                <span key={i} className="text-xs px-2 py-0.5 border border-green-200 text-green-700 rounded-full bg-green-50 font-medium">
                                    {s.name}
                                </span>
                            ))}
                            {sizes.length > 5 && (
                                <span className="text-xs px-2 py-0.5 text-green-600 font-medium">+{sizes.length - 5}</span>
                            )}
                        </div>
                    )}
                </div> */}

                {/* Price + CTA */}
                <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-bold text-green-700" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                ৳{price?.toLocaleString()}
                            </span>
                            {originalPrice > price && (
                                <span className="text-xs text-gray-400 line-through">৳{originalPrice?.toLocaleString()}</span>
                            )}
                        </div>
                        {delivery_Charge > 0 ? (
                            <p className="text-xs text-gray-400">+৳{delivery_Charge} delivery</p>
                        ) : (
                            <p className="text-xs text-green-600 font-medium">Free delivery</p>
                        )}
                    </div>

                    <Link to={`/cod-product/${_id}`}>
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            disabled={isOutOfStock}
                            className="px-4 py-2 text-xs font-bold text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', boxShadow: '0 2px 8px rgba(22,163,74,0.3)' }}
                        >
                            {isOutOfStock ? 'Sold Out' : 'Order'}
                        </motion.button>
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default CodProductCard;