import React, { useState, useMemo } from 'react';
import useMyOrders from '../NewResellar/Hooks/useMyOrders';
import {
    Search,
    Filter,
    ChevronDown,
    ChevronUp,
    Package,
    DollarSign,
    Clock,
    CheckCircle2,
    XCircle,
    ShoppingBag,
    MapPin,
    Phone,
    User
} from 'lucide-react';

const MyOrders = () => {
    const { paidOrders = [], unpaidOrders = [], myOrdersLoading } = useMyOrders();

    // State Management
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'paid' | 'unpaid'
    const [expandedOrderId, setExpandedOrderId] = useState(null);

    // Combine and tag orders for easier filtering
    const allOrders = useMemo(() => {
        const paid = paidOrders.map(order => ({ ...order, paymentStatus: 'PAID' }));
        const unpaid = unpaidOrders.map(order => ({ ...order, paymentStatus: 'PENDING' }));
        return [...paid, ...unpaid].sort((a, b) => new Date(b.createdAt.$date || b.createdAt) - new Date(a.createdAt.$date || a.createdAt));
    }, [paidOrders, unpaidOrders]);

    // Stats Calculation
    const stats = useMemo(() => {
        const totalOrders = allOrders.length;
        const totalPaid = paidOrders.length;
        const totalUnpaid = unpaidOrders.length;
        const totalSpent = paidOrders.reduce((sum, order) => sum + (order.pricing?.grandTotal || 0), 0);

        return { totalOrders, totalPaid, totalUnpaid, totalSpent };
    }, [allOrders, paidOrders, unpaidOrders]);

    // Filter Logic
    const filteredOrders = useMemo(() => {
        return allOrders.filter(order => {
            // Status Filter
            if (statusFilter === 'paid' && order.paymentStatus !== 'PAID') return false;
            if (statusFilter === 'unpaid' && order.paymentStatus !== 'PENDING') return false;

            // Search Filter (Transaction ID, Customer Name, Product Name)
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesTransaction = order.transactionID?.toLowerCase().includes(query);
                const matchesCustomer = order.deliveryInfo?.name?.toLowerCase().includes(query);
                const matchesProduct = order.items?.some(item => item.productName?.toLowerCase().includes(query));

                if (!matchesTransaction && !matchesCustomer && !matchesProduct) return false;
            }

            return true;
        });
    }, [allOrders, statusFilter, searchQuery]);

    // Helpers
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString.$date || dateString);
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
    };

    const formatCurrency = (amount, currencyRate = 1) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(amount);
    };

    const toggleExpand = (orderId) => {
        setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
    };

    // Loading State
    if (myOrdersLoading) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium">Loading your orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans text-slate-800">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Orders</h1>
                        <p className="text-slate-500 mt-1">Manage and track your purchase history</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        icon={<Package className="w-5 h-5 text-blue-600" />}
                        title="Total Orders"
                        value={stats.totalOrders}
                        bg="bg-blue-50"
                    />
                    <StatCard
                        icon={<CheckCircle2 className="w-5 h-5 text-blue-600" />}
                        title="Paid Orders"
                        value={stats.totalPaid}
                        bg="text-blue-600"
                    />
                    <StatCard
                        icon={<Clock className="w-5 h-5 text-amber-600" />}
                        title="Pending Payment"
                        value={stats.totalUnpaid}
                        bg="bg-amber-50"
                    />
                    <StatCard
                        icon={<DollarSign className="w-5 h-5 text-indigo-600" />}
                        title="Total Spent"
                        value={formatCurrency(stats.totalSpent)}
                        bg="bg-indigo-50"
                    />
                </div>

                {/* Controls: Search & Filter */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by Order ID, Customer, or Product..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                        <Filter className="w-4 h-4 text-slate-400 mr-1 flex-shrink-0" />
                        {['all', 'paid', 'unpaid'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap transition-all ${statusFilter === status
                                    ? 'bg-slate-900 text-white shadow-md'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                {status} Orders
                            </button>
                        ))}
                    </div>
                </div>

                {/* Orders Table */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    <th className="px-6 py-4">Order ID</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Items</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4">Charge</th>
                                    <th className="px-6 py-4">Payment</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center text-slate-400">
                                                <ShoppingBag className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium text-slate-600">No orders found</p>
                                                <p className="text-sm">Try adjusting your search or filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map((order) => {
                                        const isExpanded = expandedOrderId === order._id?.$oid || expandedOrderId === order._id;
                                        const orderId = order._id?.$oid || order._id;
                                        const isPaid = order.paymentStatus === 'PAID';

                                        return (
                                            <React.Fragment key={orderId}>
                                                {/* Main Row */}
                                                <tr
                                                    className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${isExpanded ? 'bg-blue-50/30' : ''}`}
                                                    onClick={() => toggleExpand(orderId)}
                                                >
                                                    <td className="px-3 py-3 bg-indigo-50 border border-white">
                                                        <span className="font-mono text-sm font-medium text-slate-700">#{order.transactionID?.slice(-8) || 'N/A'}</span>
                                                    </td>
                                                    <td className="px-3 py-3 bg-pink-50 border border-white text-sm text-slate-600">
                                                        {formatDate(order.createdAt)}
                                                    </td>
                                                    <td className="px-3 py-3 bg-blue-50 border border-white ">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                                <User className="w-4 h-4" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-slate-900">{order.deliveryInfo?.name || 'Unknown'}</p>
                                                                <p className="text-xs text-slate-500">{order.email_id}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-3 bg-purple-50 border border-white py-3 text-sm text-slate-600">
                                                        {order.items?.length || 0} item(s)
                                                    </td>
                                                    <td className="px-3 py-3 bg-teal-50 border border-white text-sm font-semibold text-slate-900">
                                                        {formatCurrency(order.pricing?.grandTotal, 1)}
                                                    </td>
                                                    <td className="px-3 bg-red-50 border border-white py-3 text-sm font-semibold text-slate-900">
                                                        {
                                                            order?.localDeliveryCost ? (
                                                                <div className="">
                                                                    <div className=""> BDT {order?.localDeliveryCost}</div>
                                                                    <p className="text-[9px] ">
                                                                        {
                                                                            order?.deliveryCostNote
                                                                        }
                                                                    </p>

                                                                </div>
                                                            ) : "N/A"
                                                        }
                                                    </td>
                                                    <td className="px-3 py-3 bg-amber-50">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${isPaid
                                                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                                                            }`}>
                                                            {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                                                            {isPaid ? 'Paid' : 'Unpaid'}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3 text-sm text-slate-600 text-blue-600 border border-blue-500/25 text-center font-semibold">
                                                        {order.status || 'Pending'}
                                                    </td>
                                                    <td className="px-3 py-3 text-right bg-rose-50 border border-white">
                                                        <button className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-700">
                                                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                                        </button>
                                                    </td>
                                                </tr>

                                                {/* Collapsible Detail Row */}
                                                {isExpanded && (
                                                    <tr className="bg-slate-50/50">
                                                        <td colSpan="9" className="px-6 py-6">
                                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-200">

                                                                {/* Column 1: Order Items */}
                                                                <div className="lg:col-span-2 space-y-4">
                                                                    <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                                        <Package className="w-4 h-4 text-slate-500" />
                                                                        Order Items ({order.items?.length})
                                                                    </h4>
                                                                    <div className="space-y-3">
                                                                        {order.items?.map((item, idx) => (
                                                                            <div key={item._id || idx} className="flex gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                                                                <img
                                                                                    src={item.productImage || 'https://via.placeholder.com/80'}
                                                                                    alt={item.productName}
                                                                                    className="w-16 h-16 object-cover rounded-md bg-slate-100 flex-shrink-0"
                                                                                />
                                                                                <div className="flex-1 min-w-0">
                                                                                    <h5 className="text-sm font-medium text-slate-900 truncate" title={item.productName}>
                                                                                        {item.productName}
                                                                                    </h5>
                                                                                    <p className="text-xs text-slate-500 mt-1">
                                                                                        {item.productCategory} {item.productSubCategory && `• ${item.productSubCategory}`}
                                                                                    </p>
                                                                                    <div className="flex items-center justify-between mt-2">
                                                                                        <span className="text-xs text-slate-600">Qty: {item.productQuantity} × ৳{Math.round((item.selectedSku?.sell_price || item.productPrice || 0) * (order.pricing?.currencyRate || 1))}</span>
                                                                                        <span className="text-sm font-semibold text-slate-900">
                                                                                            ৳{Math.round((item.selectedSku?.sell_price || item.productPrice || 0) * (item.productQuantity || 1) * (order.pricing?.currencyRate || 1))}
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>

                                                                {/* Column 2: Delivery & Pricing */}
                                                                <div className="space-y-6">
                                                                    {/* Delivery Info */}
                                                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                                                                        <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                                            <MapPin className="w-4 h-4 text-slate-500" />
                                                                            Delivery Information
                                                                        </h4>
                                                                        <div className="space-y-2 text-sm">
                                                                            <div className="flex items-start gap-2">
                                                                                <User className="w-4 h-4 text-slate-400 mt-0.5" />
                                                                                <span className="text-slate-700">{order.deliveryInfo?.name}</span>
                                                                            </div>
                                                                            <div className="flex items-start gap-2">
                                                                                <Phone className="w-4 h-4 text-slate-400 mt-0.5" />
                                                                                <span className="text-slate-700">{order.deliveryInfo?.phone}</span>
                                                                            </div>
                                                                            <div className="flex items-start gap-2">
                                                                                <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                                                                                <span className="text-slate-700">
                                                                                    {order.deliveryInfo?.address}, {order.deliveryInfo?.thana}, {order.deliveryInfo?.district}
                                                                                </span>
                                                                            </div>
                                                                            {order.deliveryInfo?.notes && (
                                                                                <div className="mt-2 p-2 bg-amber-50 rounded text-xs text-amber-800 border border-amber-100">
                                                                                    <span className="font-semibold">Note:</span> {order.deliveryInfo.notes}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    {/* Pricing Breakdown */}
                                                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-2">
                                                                        <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                                            <DollarSign className="w-4 h-4 text-slate-500" />
                                                                            Pricing Breakdown
                                                                        </h4>
                                                                        <div className="space-y-2 text-sm">
                                                                            <div className="flex justify-between text-slate-600">
                                                                                <span>Subtotal</span>
                                                                                <span>{order.pricing?.subtotal}</span>
                                                                            </div>
                                                                            <div className="flex justify-between text-slate-600">
                                                                                <span>Delivery Charge</span>
                                                                                <span>{order.pricing?.totalDelivery}</span>
                                                                            </div>
                                                                            <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between font-bold text-slate-900 text-base">
                                                                                <span>Grand Total</span>
                                                                                <span>{order.pricing?.grandTotal}</span>
                                                                            </div>
                                                                        </div>


                                                                    </div>
                                                                </div>

                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer / Pagination Placeholder */}
                    <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between text-sm text-slate-500">
                        <span>Showing {filteredOrders.length} of {allOrders.length} orders</span>
                        <div className="flex gap-2">
                            <button disabled className="px-3 py-1.5 border border-slate-200 rounded-md bg-white text-slate-400 cursor-not-allowed">Previous</button>
                            <button disabled className="px-3 py-1.5 border border-slate-200 rounded-md bg-white text-slate-400 cursor-not-allowed">Next</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-component for Stats Cards to keep code clean
const StatCard = ({ icon, title, value, bg }) => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between hover:shadow-md transition-shadow">
        <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${bg}`}>
            {icon}
        </div>
    </div>
);

export default MyOrders;