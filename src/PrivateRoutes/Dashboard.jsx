import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    FiPackage, FiShoppingBag, FiDollarSign, FiMoreVertical,
    FiArrowUpRight, FiArrowDownRight, FiBell, FiSearch,
    FiChevronRight, FiClock, FiTruck, FiCheckCircle, FiXCircle,
    FiRefreshCw, FiCalendar
} from 'react-icons/fi';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import useGetUserData from '../NewResellar/Hooks/useGetUserData';
import { FaExternalLinkAlt, FaLink } from 'react-icons/fa';
import useMyOrders from '../NewResellar/Hooks/useMyOrders';

/* ───────────── order status meta (matches Orders.jsx STATUS_OPTIONS) ───────────── */
const STATUS_STYLES = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', icon: <FiClock />, chart: '#F59E0B' },
    accept: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', icon: <FiCheckCircle />, chart: '#3B82F6' },
    processing: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500', icon: <FiRefreshCw />, chart: '#6366F1' },
    'on air': { bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-500', icon: <FiTruck />, chart: '#0EA5E9' },
    'in dhaka': { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500', icon: <FiTruck />, chart: '#A855F7' },
    'placed curiar': { bg: 'bg-pink-50', text: 'text-pink-700', dot: 'bg-pink-500', icon: <FiTruck />, chart: '#EC4899' },
    'on the way': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', icon: <FiTruck />, chart: '#F97316' },
    delivered: { bg: 'text-blue-600', text: 'text-blue-600', dot: 'text-blue-600', icon: <FiCheckCircle />, chart: '#2563eb' },
    cancel: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500', icon: <FiXCircle />, chart: '#EF4444' },
};
const STATUS_ORDER = ['pending', 'accept', 'processing', 'on air', 'in dhaka', 'placed curiar', 'on the way', 'delivered', 'cancel'];

const getOrderDate = (order) => new Date(order?.createdAt?.$date || order?.createdAt || Date.now());
const money = (n) => `৳${(Number(n) || 0).toLocaleString()}`;

/* ───────────── animation variants ───────────── */
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 16 } }
};

/* ───────────── status badge helper ───────────── */
const StatusBadge = ({ status }) => {
    const key = (status || 'pending').toLowerCase();
    const s = STATUS_STYLES[key] || STATUS_STYLES.pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot} animate-pulse`} />
            {status || 'Pending'}
        </span>
    );
};

/* ───────────── stat card component ───────────── */
const StatCard = ({ icon: Icon, label, value, change, changeLabel, color }) => (
    <motion.div
        variants={itemVariants}
        whileHover={{ y: -6, transition: { type: 'spring', stiffness: 300 } }}
        className="relative overflow-hidden bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-shadow duration-300 group"
    >
        <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${color} opacity-[0.07] group-hover:opacity-[0.12] transition-opacity duration-500 group-hover:scale-125 transform`} />

        <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
                    <Icon className="text-white text-lg" />
                </div>
                <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600">
                    <FiMoreVertical />
                </button>
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
            <p className="text-3xl font-bold text-gray-900 tracking-tight truncate">{value}</p>
            {change !== undefined && (
                <div className="flex items-center gap-1.5 mt-3">
                    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-blue-500 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                        {change >= 0 ? <FiArrowUpRight className="text-[10px]" /> : <FiArrowDownRight className="text-[10px]" />}
                        {Math.abs(change)}%
                    </span>
                    <span className="text-xs text-gray-400">{changeLabel}</span>
                </div>
            )}
        </div>
    </motion.div>
);

/* ───────────── main component ───────────── */
const Dashboard = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const { userData, userDataLoading } = useGetUserData();
    const { myOrders, paidOrders, unpaidOrders, myOrdersLoading } = useMyOrders();

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const greeting = () => {
        const h = currentTime.getHours();
        if (h < 12) return 'Good Morning';
        if (h < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    // ── real order status breakdown (for pie chart) ──
    const orderStatusData = useMemo(() => {
        const counts = {};
        (myOrders || []).forEach(o => {
            const key = (o.status || 'Pending').toLowerCase();
            counts[key] = (counts[key] || 0) + 1;
        });
        return STATUS_ORDER
            .filter(key => counts[key])
            .map(key => ({
                name: key.charAt(0).toUpperCase() + key.slice(1),
                value: counts[key],
                color: STATUS_STYLES[key].chart
            }));
    }, [myOrders]);

    // ── real monthly revenue trend from paid orders (last 7 months) ──
    const revenueData = useMemo(() => {
        const now = new Date();
        const months = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleString('en-US', { month: 'short' }), revenue: 0, orders: 0 });
        }
        (paidOrders || []).forEach(o => {
            const d = getOrderDate(o);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            const bucket = months.find(m => m.key === key);
            if (bucket) {
                bucket.revenue += Number(o.pricing?.grandTotal) || 0;
                bucket.orders += 1;
            }
        });
        return months;
    }, [paidOrders]);

    // ── most recent orders (real) ──
    const recentOrders = useMemo(() => {
        return [...(myOrders || [])]
            .sort((a, b) => getOrderDate(b) - getOrderDate(a))
            .slice(0, 8);
    }, [myOrders]);

    // ── pending orders count for the notification bell ──
    const pendingCount = useMemo(
        () => (myOrders || []).filter(o => !o.status || o.status.toLowerCase() === 'pending').length,
        [myOrders]
    );

    const totalPaidAmount = paidOrders?.reduce((acc, order) => acc + (Number(order.pricing?.grandTotal) || 0), 0) || 0;
    const totalUnpaidAmount = unpaidOrders?.reduce((acc, order) => acc + (Number(order.pricing?.grandTotal) || 0), 0) || 0;

    if (userDataLoading || myOrdersLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
            />
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="min-h-screen bg-[#FAFBFC] text-gray-800"
        >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">

                {/* ───── header ───── */}
                <motion.div variants={itemVariants} initial="hidden" animate="show" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                        >
                            {greeting()}  👋
                        </motion.h1>
                        <p className="text-gray-500 mt-1 text-sm sm:text-base">Here's what's happening with your orders today.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* search */}
                        <div className="relative hidden md:block">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="pl-10 pr-4 py-2.5 w-64 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                            />
                        </div>
                        {/* notification - real pending order count */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="relative p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                        >
                            <FiBell className="text-gray-600 text-lg" />
                            {pendingCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {pendingCount > 99 ? '99+' : pendingCount}
                                </span>
                            )}
                        </motion.button>
                        {/* avatar */}
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg cursor-pointer"
                        >
                            RS
                        </motion.div>
                    </div>
                </motion.div>

                {/* ───── my website ───── */}

                {
                    userData?.user?.accountType !== "user" && (
                        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-4">
                                <FaLink className="text-indigo-600" />
                                My Website
                            </h3>

                            <p className="text-sm text-gray-500 mb-2">
                                Your personalized website link
                            </p>

                            <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 rounded-lg p-3">
                                <input
                                    type="text"
                                    readOnly
                                    value={window.location.href.replace(
                                        "/user/dashboard",
                                        `/web/${userData?.user?.uid}`
                                    )}
                                    className="flex-1 bg-transparent outline-none text-sm text-gray-700"
                                />

                                <button
                                    onClick={() =>
                                        navigator.clipboard.writeText(
                                            window.location.href.replace(
                                                "/user/dashboard",
                                                `/web/${userData?.user?.uid}`
                                            )
                                        )
                                    }
                                    className="px-3 py-2 text-sm font-medium rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition"
                                >
                                    Copy
                                </button>
                            </div>

                            <a
                                href={window.location.href.replace(
                                    "/user/dashboard",
                                    `/web/${userData?.user?.uid}`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-indigo-600 text-indigo-600 hover:bg-indigo-50 transition"
                            >
                                <FaExternalLinkAlt />
                                Go to My Website
                            </a>
                        </div>
                    )
                }




                {/* ───── order stat cards (real data only) ───── */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                >
                    <StatCard icon={FiShoppingBag} label="Total Orders" value={myOrders?.length || 0} color="from-indigo-500 to-indigo-600" />
                    <StatCard icon={FiCheckCircle} label="Total Paid Orders" value={paidOrders?.length || 0} color="from-blue-500 to-blue-600" />
                    <StatCard icon={FiClock} label="Total Unpaid Orders" value={unpaidOrders?.length || 0} color="from-amber-500 to-amber-600" />
                    <StatCard icon={FiDollarSign} label="Total Paid Amount" value={money(totalPaidAmount)} color="from-blue-600 to-indigo-600" />
                    <StatCard icon={FiDollarSign} label="Total Unpaid Amount" value={money(totalUnpaidAmount)} color="from-rose-500 to-rose-600" />
                    <StatCard icon={FiPackage} label="Commission Income" value={money(userData?.commisionIncome)} color="from-indigo-500 to-purple-600" />
                </motion.div>

                {/* ───── charts row (real data) ───── */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 xl:grid-cols-3 gap-5"
                >
                    {/* revenue chart */}
                    <motion.div variants={itemVariants} className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Revenue Overview</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Monthly revenue from paid orders (last 7 months)</p>
                        </div>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#6366F1" stopOpacity={0.2} />
                                            <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `৳${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', fontSize: '13px' }}
                                        formatter={(v) => [money(v), 'Revenue']}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2.5} fill="url(#revGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* order status pie */}
                    <motion.div variants={itemVariants} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Order Status</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Current order breakdown</p>
                        </div>
                        {orderStatusData.length === 0 ? (
                            <div className="h-52 flex items-center justify-center text-sm text-gray-400">No orders yet</div>
                        ) : (
                            <>
                                <div className="h-52">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={orderStatusData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={55}
                                                outerRadius={85}
                                                paddingAngle={4}
                                                dataKey="value"
                                                strokeWidth={0}
                                            >
                                                {orderStatusData.map((entry, i) => (
                                                    <Cell key={i} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', fontSize: '13px' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="grid grid-cols-2 gap-3 mt-2">
                                    {orderStatusData.map((item, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                                            <span className="text-xs text-gray-500 truncate">{item.name}</span>
                                            <span className="text-xs font-bold text-gray-900 ml-auto">{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </motion.div>
                </motion.div>

                {/* ───── recent orders (real data, full width) ───── */}
                <motion.div variants={itemVariants} initial="hidden" animate="show" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between p-6 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Recent Orders</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Latest transactions from your store</p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
                        >
                            View All <FiChevronRight />
                        </motion.button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-t border-gray-100">
                                    {['Order', 'Customer', 'Amount', 'Status', 'Date'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/60">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-400">No orders yet</td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order, i) => (
                                        <motion.tr
                                            key={order._id?.$oid || order._id || i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                                        >
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-semibold text-indigo-600">
                                                    #{String(order._id?.$oid || order._id || '').slice(-8).toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{order.deliveryInfo?.name || 'N/A'}</p>
                                                    <p className="text-xs text-gray-400">{order.deliveryInfo?.phone || ''}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-bold text-gray-900">{money(order.pricing?.grandTotal)}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                                    <FiCalendar className="text-xs" />
                                                    {getOrderDate(order).toLocaleDateString()}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

            </div>
        </motion.div>
    );
};

export default Dashboard;