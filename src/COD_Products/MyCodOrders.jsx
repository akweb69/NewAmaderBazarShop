import React, { useState } from 'react';
import { useAuth } from '../NewResellar/Context/MyContext';
import useMyCodOrders from '../NewResellar/Hooks/useMyCodOrders';
import Loader from '../Loader/Loader';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaChevronDown,
    FaMapMarkerAlt,
    FaCalendarAlt,
    FaClock,
    FaMoneyBillWave,
    FaShoppingBag,
    FaInfoCircle,
    FaBoxOpen
} from 'react-icons/fa';

const MyCodOrders = () => {
    const { myCodOrders, isLoading } = useMyCodOrders();
    const [expandedOrderId, setExpandedOrderId] = useState(null);

    const toggleExpand = (orderId) => {
        setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader />
            </div>
        );
    }

    if (!myCodOrders || myCodOrders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                <FaBoxOpen className="text-6xl text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-600">No COD Orders Found</h2>
                <p className="text-gray-400 mt-2 text-center">You haven't placed any Cash on Delivery orders yet.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        {/* <FaMoneyBillWave className="text-blue-600" /> */}
                        My COD Orders
                    </h1>
                    <p className="text-gray-500 mt-2">Manage and track your Cash on Delivery orders.</p>
                </motion.div>

                {/* Main Container */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Table Header (Hidden on mobile) */}
                    <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50/80 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider backdrop-blur-sm">
                        <div className="col-span-2">Order ID</div>
                        <div className="col-span-3">Customer</div>
                        <div className="col-span-2">Date & Time</div>
                        <div className="col-span-2">Total</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-1 text-center">Action</div>
                    </div>

                    {/* Order List */}
                    <div className="divide-y divide-gray-100">
                        {myCodOrders.map((order, index) => {
                            // Safely extract ID whether it's a MongoDB object or plain string
                            const orderId = order._id?.$oid || order._id;
                            const isExpanded = expandedOrderId === orderId;

                            return (
                                <motion.div
                                    key={orderId}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                    className="group"
                                >
                                    {/* Main Clickable Row */}
                                    <div
                                        onClick={() => toggleExpand(orderId)}
                                        className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:p-5 cursor-pointer transition-all duration-200 active:scale-[0.99] md:active:scale-100 ${isExpanded ? 'text-blue-600' : 'hover:bg-gray-50'}`}
                                    >
                                        {/* Mobile Layout (visible only on small screens) */}
                                        <div className="md:hidden flex flex-col gap-3 w-full">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="text-xs font-medium text-gray-400">Order ID</span>
                                                    <p className="text-sm font-mono font-semibold text-gray-800 truncate max-w-[200px]">{orderId}</p>
                                                </div>
                                                <StatusBadge status={order.orderStatus} />
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <FaShoppingBag className="text-gray-400 flex-shrink-0" />
                                                <span className="truncate">{order.product?.title}</span>
                                            </div>
                                            <div className="flex justify-between items-center mt-1 pt-2 border-t border-gray-100">
                                                <span className="text-lg font-bold text-gray-800">৳{order.grand_total}</span>
                                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                                    <FaCalendarAlt /> {order.orderDate?.split('T')[0]}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Desktop Layout */}
                                        <div className="hidden md:flex col-span-2 items-center">
                                            <span className="text-sm font-mono text-gray-600 truncate" title={orderId}>
                                                {orderId?.substring(0, 12)}...
                                            </span>
                                        </div>
                                        <div className="hidden md:flex col-span-3 items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:text-blue-600 group-hover:text-blue-600 transition-colors">
                                                <FaMapMarkerAlt size={14} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-gray-800">{order.customerName}</p>
                                                <p className="text-xs text-gray-500 truncate max-w-[150px]">{order.customerCity}</p>
                                            </div>
                                        </div>
                                        <div className="hidden md:flex col-span-2 items-center gap-2 text-sm text-gray-600">
                                            <FaCalendarAlt className="text-gray-400" />
                                            <span>{order.orderDate?.split('T')[0]}</span>
                                        </div>
                                        <div className="hidden md:flex col-span-2 items-center">
                                            <span className="text-base font-bold text-gray-800">৳{order.grand_total}</span>
                                        </div>
                                        <div className="hidden md:flex col-span-2 items-center">
                                            <StatusBadge status={order.orderStatus} />
                                        </div>
                                        <div className="hidden md:flex col-span-1 items-center justify-center">
                                            <motion.div
                                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                                transition={{ duration: 0.3 }}
                                                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:text-blue-600 group-hover:text-blue-600 transition-colors"
                                            >
                                                <FaChevronDown size={14} />
                                            </motion.div>
                                        </div>
                                    </div>

                                    {/* Collapsible Detailed Content */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: 'easeInOut' }}
                                                className="overflow-hidden"
                                            >
                                                <div className="p-4 md:p-6 bg-gray-50/50 border-t border-gray-100">
                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                                                        {/* Left Column: Customer & Order Info */}
                                                        <div className="space-y-4">
                                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                                                <FaInfoCircle className="text-blue-600" />
                                                                Customer & Delivery Details
                                                            </h3>
                                                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3">
                                                                <div className="flex items-start gap-3">
                                                                    <FaMapMarkerAlt className="text-blue-600 mt-1 flex-shrink-0" />
                                                                    <div>
                                                                        <p className="text-sm font-semibold text-gray-800">{order.customerName}</p>
                                                                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                                                                            <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">Phone</span>
                                                                            {order.customerPhone}
                                                                        </p>
                                                                        <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                                                                            {order.customerAddress}, {order.customerCity}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <div className="h-px bg-gray-100" />
                                                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                                                    <FaClock className="text-gray-400 flex-shrink-0" />
                                                                    <span>Placed on {order.orderDate?.split('T')[0]} at {order.orderTime}</span>
                                                                </div>
                                                                {order.orderNotes && (
                                                                    <>
                                                                        <div className="h-px bg-gray-100" />
                                                                        <div className="flex items-start gap-3 bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                                                                            <FaInfoCircle className="text-amber-500 mt-0.5 flex-shrink-0" />
                                                                            <div>
                                                                                <p className="text-xs font-semibold text-amber-700 uppercase mb-1">Order Notes</p>
                                                                                <p className="text-sm text-gray-700 italic">"{order.orderNotes}"</p>
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Right Column: Product & Pricing Info */}
                                                        <div className="space-y-4">
                                                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                                                <FaShoppingBag className="text-blue-600" />
                                                                Product & Pricing Breakdown
                                                            </h3>
                                                            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
                                                                <div className="flex gap-4">
                                                                    <img
                                                                        src={order.product?.thumbnail}
                                                                        alt={order.product?.title}
                                                                        className="w-20 h-20 object-cover rounded-lg border border-gray-100 flex-shrink-0"
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{order.product?.title}</p>
                                                                        <div className="flex flex-wrap gap-2 mt-3">
                                                                            {order.selectedColor && (
                                                                                <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
                                                                                    Color: {order.selectedColor}
                                                                                </span>
                                                                            )}
                                                                            {order.selectedSize?.name && (
                                                                                <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
                                                                                    Size: {order.selectedSize.name}
                                                                                </span>
                                                                            )}
                                                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
                                                                                Qty: {order.quantity}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="h-px bg-gray-100" />

                                                                <div className="space-y-2 text-sm">
                                                                    <div className="flex justify-between text-gray-600">
                                                                        <span>Product Total</span>
                                                                        <span className="font-medium">৳{order.product_total_price}</span>
                                                                    </div>
                                                                    <div className="flex justify-between text-gray-600">
                                                                        <span>Delivery Charge</span>
                                                                        <span className="font-medium">৳{order.delivery_charge}</span>
                                                                    </div>
                                                                    <div className="h-px bg-gray-100 my-2" />
                                                                    <div className="flex justify-between text-base font-bold text-gray-800">
                                                                        <span>Grand Total</span>
                                                                        <span className="text-blue-600 text-lg">৳{order.grand_total}</span>
                                                                    </div>
                                                                    <div className="flex justify-between items-center text-xs text-gray-500 pt-1">
                                                                        <span>Payment Method</span>
                                                                        <span className="inline-flex items-center gap-1 font-semibold text-gray-700 bg-gray-100 px-2 py-1 rounded">
                                                                            <FaMoneyBillWave className="text-blue-600" /> {order.paymentMethod}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper Component for Status Badge
const StatusBadge = ({ status }) => {
    const statusStyles = {
        Pending: 'bg-amber-50 text-amber-700 border-amber-200',
        Processing: 'bg-blue-50 text-blue-700 border-blue-200',
        Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
        Delivered: 'bg-blue-50 text-blue-700 border-blue-200',
        Cancelled: 'bg-red-50 text-red-700 border-red-200',
    };

    const dotColors = {
        Pending: 'bg-amber-500',
        Processing: 'bg-blue-500',
        Shipped: 'bg-purple-500',
        Delivered: 'bg-blue-600',
        Cancelled: 'bg-red-500',
    };

    const defaultStyle = 'bg-gray-50 text-gray-700 border-gray-200';
    const defaultDot = 'bg-gray-400';

    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyles[status] || defaultStyle}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColors[status] || defaultDot}`}></span>
            {status || 'Unknown'}
        </span>
    );
};

export default MyCodOrders;