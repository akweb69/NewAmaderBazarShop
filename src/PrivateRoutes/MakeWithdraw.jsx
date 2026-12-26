import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import {
    FiDollarSign, FiTrendingUp, FiCreditCard, FiSmartphone, FiHome,
    FiCheckCircle, FiClock, FiXCircle, FiInfo, FiDownload,
    FiCalendar, FiMoreVertical, FiRefreshCw, FiCheck, FiMinus, FiPlus,
    FiSend, FiPackage, FiAlertTriangle
} from 'react-icons/fi';
import { IoWallet } from 'react-icons/io5';
import useGetUserData from '../NewResellar/Hooks/useGetUserData';

/* ───────────── payment methods config ───────────── */
const paymentMethods = [
    {
        id: 'bank',
        name: 'Bank Transfer',
        icon: <FiHome />,
        color: 'from-blue-500 to-blue-600',
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        processingTime: '2-3 business days',
        fee: 'Free',
        fields: ['bankName', 'accountNumber', 'routingNumber', 'accountHolder'],
    },
    {
        id: 'bkash',
        name: 'bKash',
        icon: <FiSmartphone />,
        color: 'from-pink-500 to-pink-600',
        bgColor: 'bg-pink-50',
        textColor: 'text-pink-600',
        borderColor: 'border-pink-200',
        processingTime: '1-2 hours',
        fee: 'Free',
        fields: ['phoneNumber'],
    },
    {
        id: 'nagad',
        name: 'Nagad',
        icon: <FiSmartphone />,
        color: 'from-orange-500 to-orange-600',
        bgColor: 'bg-orange-50',
        textColor: 'text-orange-600',
        borderColor: 'border-orange-200',
        processingTime: '1-2 hours',
        fee: 'Free',
        fields: ['phoneNumber'],
    },
    {
        id: 'rocket',
        name: 'Rocket',
        icon: <FiSmartphone />,
        color: 'from-purple-500 to-purple-600',
        bgColor: 'bg-purple-50',
        textColor: 'text-purple-600',
        borderColor: 'border-purple-200',
        processingTime: '1-2 hours',
        fee: 'Free',
        fields: ['phoneNumber'],
    },
    {
        id: 'upay',
        name: 'Upay',
        icon: <FiSmartphone />,
        color: 'from-indigo-500 to-indigo-600',
        bgColor: 'bg-indigo-50',
        textColor: 'text-indigo-600',
        borderColor: 'border-indigo-200',
        processingTime: '1-2 hours',
        fee: 'Free',
        fields: ['phoneNumber'],
    },
];

/* ───────────── animation variants ───────────── */
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 16 } }
};

/* ───────────── status badge ───────────── */
const StatusBadge = ({ status }) => {
    const key = (status || 'Pending').toLowerCase();
    const map = {
        completed: { bg: 'text-blue-600', text: 'text-blue-600', dot: 'text-blue-600' },
        accepted: { bg: 'text-blue-600', text: 'text-blue-600', dot: 'text-blue-600' },
        approved: { bg: 'text-blue-600', text: 'text-blue-600', dot: 'text-blue-600' },
        pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
        rejected: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
    };
    const s = map[key] || map.pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${key === 'pending' ? 'animate-pulse' : ''}`} />
            {status}
        </span>
    );
};

/* ───────────── balance / stat card ───────────── */
const BalanceCard = ({ icon: Icon, label, value, subtext, color }) => (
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
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">৳{(value || 0).toFixed(2)}</p>
            {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
        </div>
    </motion.div>
);

/* ───────────── main component ───────────── */
const MakeWithdraw = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const { userData, userDataLoading, refetch: refetchUser } = useGetUserData();

    // ✅ only commission income is used now (referral income removed)
    const commissionIncome = userData?.commisionIncome || 0;
    const userEmail = userData?.user?.email || userData?.email;
    const userName = userData?.user?.displayName || userData?.name || 'N/A';

    const [withdrawHistory, setWithdrawHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    const [minWithdrawAmount] = useState(100);
    const [maximumWithdrawAmount] = useState(25000);

    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [formData, setFormData] = useState({});
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);


    /* ───────────── fetch withdrawal history from API ─────────────
       Backend route: GET /commision_withdraw_management/:email
       (filters on the `email` field stored on each document) */
    const fetchWithdrawHistory = async () => {
        if (!userEmail) return;
        setHistoryLoading(true);
        try {
            const res = await axios.get(`${base_url}/commision_withdraw_management/${userEmail}`);
            setWithdrawHistory(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            toast.error('Failed to load withdrawal history');
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        fetchWithdrawHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userEmail]);

    /* ───────────── derived stats from real history ───────────── */
    const stats = useMemo(() => {
        let totalRequested = 0;
        let acceptedAmount = 0, acceptedCount = 0;
        let pendingAmount = 0, pendingCount = 0;
        let rejectedAmount = 0, rejectedCount = 0;

        withdrawHistory.forEach((w) => {
            const amt = parseFloat(w.amount) || 0;
            totalRequested += amt;
            const status = (w.status || '').toLowerCase();

            if (status === 'completed' || status === 'accepted' || status === 'approved') {
                acceptedAmount += amt;
                acceptedCount += 1;
            } else if (status === 'pending') {
                pendingAmount += amt;
                pendingCount += 1;
            } else if (status === 'rejected') {
                rejectedAmount += amt;
                rejectedCount += 1;
            }
        });

        return { totalRequested, acceptedAmount, acceptedCount, pendingAmount, pendingCount, rejectedAmount, rejectedCount };
    }, [withdrawHistory]);

    // available balance = commission income - already accepted - locked in pending requests
    const availableBalance = commissionIncome
    const progressPercent = Math.min((availableBalance / maximumWithdrawAmount) * 100, 100);
    const totalIncome = commissionIncome + stats.pendingAmount + stats.acceptedAmount;


    useEffect(() => {
        if (selectedMethod) {
            const method = paymentMethods.find(m => m.id === selectedMethod);
            const initialData = {};
            method?.fields.forEach(field => {
                initialData[field] = '';
            });
            setFormData(initialData);
        }
    }, [selectedMethod]);

    const handleAmountChange = (value) => {
        const numValue = parseFloat(value) || 0;
        if (numValue > maximumWithdrawAmount) {
            toast.error(`Maximum withdrawal amount is ৳${maximumWithdrawAmount}`);
            return;
        }
        setWithdrawAmount(value);
    };

    const adjustAmount = (delta) => {
        const current = parseFloat(withdrawAmount) || 0;
        const newValue = Math.max(0, Math.min(maximumWithdrawAmount, current + delta));
        setWithdrawAmount(newValue.toString());
    };

    const validateForm = () => {
        const amount = parseFloat(withdrawAmount);

        if (!amount || amount < minWithdrawAmount) {
            toast.error(`Minimum withdrawal amount is ৳${minWithdrawAmount}`);
            return false;
        }

        if (amount > availableBalance) {
            toast.error('Insufficient balance');
            return false;
        }

        if (!selectedMethod) {
            toast.error('Please select a withdrawal method');
            return false;
        }

        const method = paymentMethods.find(m => m.id === selectedMethod);
        for (const field of method.fields) {
            if (!formData[field]?.trim()) {
                toast.error('Please fill in all required fields');
                return false;
            }
        }

        if (selectedMethod !== 'bank' && !/^\d{11}$/.test(formData.phoneNumber || '')) {
            toast.error('Please enter a valid 11-digit phone number');
            return false;
        }

        return true;
    };

    const handleSubmit = () => {
        if (!validateForm()) return;
        setShowConfirmModal(true);
    };

    /* ───────────── submit withdrawal request to API ─────────────
       Backend route: POST /commision_withdraw_management
       Document MUST include an `email` field — the user-facing
       GET /commision_withdraw_management/:email route filters on it. */
    const confirmWithdrawal = async () => {
        setSubmitting(true);
        const loadToast = toast.loading('Processing withdrawal...');

        try {
            const method = paymentMethods.find(m => m.id === selectedMethod);

            const payload = {
                userId: userData?._id,
                userName,
                email: userEmail, // required for GET /:email lookup on backend
                amount: parseFloat(withdrawAmount),
                method: method.name,
                account: selectedMethod === 'bank' ? formData.accountNumber : formData.phoneNumber,
                processingTime: method.processingTime,
                status: 'Pending',
                bankDetails: selectedMethod === 'bank' ? formData : null,
                createdAt: new Date().toISOString(),
            };

            await axios.post(`${base_url}/commision_withdraw_management`, payload);

            toast.dismiss(loadToast);
            toast.success('🎉 Withdrawal request submitted successfully!', {
                duration: 4000,
                icon: '💰',
            });

            // reset form
            setWithdrawAmount('');
            setSelectedMethod(null);
            setFormData({});
            setShowConfirmModal(false);

            // refresh history + user data
            fetchWithdrawHistory();
            refetchUser && refetchUser();
        } catch (error) {
            toast.dismiss(loadToast);
            toast.error(error?.response?.data?.message || 'Failed to process withdrawal');
        } finally {
            setSubmitting(false);
        }
    };

    const renderFormField = (field) => {
        const labels = {
            bankName: 'Bank Name',
            accountNumber: 'Account Number',
            routingNumber: 'Routing Number',
            accountHolder: 'Account Holder Name',
            phoneNumber: 'Phone Number (e.g., 01712345678)',
        };

        return (
            <motion.div
                key={field}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
            >
                <label className="text-sm font-semibold text-gray-700">
                    {labels[field]} <span className="text-rose-500">*</span>
                </label>
                <input
                    type={field === 'accountNumber' || field === 'routingNumber' ? 'text' : field === 'phoneNumber' ? 'tel' : 'text'}
                    value={formData[field] || ''}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    placeholder={labels[field]}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                />
            </motion.div>
        );
    };

    const formatDate = (w) => {
        const raw = w.createdAt || w.date;
        if (!raw) return '—';
        try {
            return new Date(raw).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch {
            return raw;
        }
    };

    if (userDataLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] bg-[#FAFBFC]">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
                />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="min-h-screen bg-[#FAFBFC] text-gray-800"
        >
            <Toaster position="top-right" toastOptions={{
                style: { borderRadius: '12px', background: '#fff', color: '#1f2937', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }
            }} />

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">

                {/* ───── header ───── */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                                Withdraw Funds
                            </h1>
                            <motion.span
                                animate={{ y: [0, -5, 0] }}
                                transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
                                className="text-2xl"
                            >
                                💸
                            </motion.span>
                        </div>
                        <p className="text-gray-500 text-sm sm:text-base">Transfer your commission earnings to your preferred payment method</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => { fetchWithdrawHistory(); refetchUser && refetchUser(); }}
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                        <FiRefreshCw className={`text-sm ${historyLoading ? 'animate-spin' : ''}`} /> Refresh
                    </motion.button>
                </motion.div>

                {/* ───── stat cards ───── */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                >
                    <BalanceCard
                        icon={FiTrendingUp}
                        label="Commission Income"
                        value={totalIncome}
                        subtext="Total lifetime commission"
                        color="from-indigo-500 to-indigo-600"
                    />
                    <BalanceCard
                        icon={IoWallet}
                        label="Available Balance"
                        value={availableBalance}
                        subtext="Ready to withdraw"
                        color="from-blue-500 to-blue-600"
                    />
                    <BalanceCard
                        icon={FiPackage}
                        label="Total Withdraw"
                        value={stats.totalRequested}
                        subtext={`${withdrawHistory.length} request(s) total`}
                        color="from-slate-500 to-slate-600"
                    />
                    <BalanceCard
                        icon={FiClock}
                        label="Pending Withdraw"
                        value={stats.pendingAmount}
                        subtext={`${stats.pendingCount} request(s) pending`}
                        color="from-amber-500 to-amber-600"
                    />
                    <BalanceCard
                        icon={FiCheckCircle}
                        label="Accepted Withdraw"
                        value={stats.acceptedAmount}
                        subtext={`${stats.acceptedCount} request(s) accepted`}
                        color="from-teal-500 to-teal-600"
                    />
                    <BalanceCard
                        icon={FiXCircle}
                        label="Rejected Withdraw"
                        value={stats.rejectedAmount}
                        subtext={`${stats.rejectedCount} request(s) rejected`}
                        color="from-rose-500 to-rose-600"
                    />
                </motion.div>

                {/* ───── withdrawal form ───── */}
                <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm"
                >
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">New Withdrawal Request</h3>
                        <p className="text-sm text-gray-500">Fill in the details below to withdraw your funds</p>
                    </div>

                    <div className="space-y-8">
                        {/* amount input */}
                        <div className="space-y-3">
                            <label className="text-sm font-semibold text-gray-700">
                                Withdrawal Amount <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">৳</div>
                                <input
                                    type="number"
                                    value={withdrawAmount}
                                    onChange={(e) => handleAmountChange(e.target.value)}
                                    placeholder="Enter amount"
                                    min={minWithdrawAmount}
                                    max={maximumWithdrawAmount}
                                    className="w-full pl-10 pr-24 py-4 bg-gray-50 border border-gray-200 rounded-xl text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    <button
                                        onClick={() => adjustAmount(-10)}
                                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                                    >
                                        <FiMinus className="text-sm" />
                                    </button>
                                    <button
                                        onClick={() => adjustAmount(10)}
                                        className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                                    >
                                        <FiPlus className="text-sm" />
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>Min: ৳{minWithdrawAmount}</span>
                                <span>Max: ৳{maximumWithdrawAmount}</span>
                            </div>
                            {/* progress bar */}
                            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPercent}%` }}
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {[100, 250, 500, 1000, 2000, 5000, 10000].map(amount => (
                                    <motion.button
                                        key={amount}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setWithdrawAmount(amount.toString())}
                                        className="px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg transition-colors"
                                    >
                                        ৳{amount}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* payment method selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-semibold text-gray-700">
                                Payment Method <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                {paymentMethods.map((method) => (
                                    <motion.button
                                        key={method.id}
                                        whileHover={{ scale: 1.03, y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => setSelectedMethod(method.id)}
                                        className={`relative p-4 rounded-xl border-2 transition-all ${selectedMethod === method.id
                                            ? `${method.borderColor} ${method.bgColor} shadow-lg`
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                            }`}
                                    >
                                        {selectedMethod === method.id && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center"
                                            >
                                                <FiCheck className="text-white text-xs" />
                                            </motion.div>
                                        )}
                                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center text-white text-lg mx-auto mb-2 shadow-md`}>
                                            {method.icon}
                                        </div>
                                        <p className="text-xs font-semibold text-gray-900 text-center">{method.name}</p>
                                        <p className="text-[10px] text-gray-500 text-center mt-1">{method.processingTime}</p>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* dynamic form fields */}
                        <AnimatePresence mode="wait">
                            {selectedMethod && (
                                <motion.div
                                    key={selectedMethod}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-4 overflow-hidden"
                                >
                                    <div className="pt-4 border-t border-gray-100">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-4">
                                            {paymentMethods.find(m => m.id === selectedMethod).name} Details
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {paymentMethods.find(m => m.id === selectedMethod).fields.map(field => renderFormField(field))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {availableBalance < minWithdrawAmount && (
                            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                                <FiAlertTriangle className="text-amber-600 mt-0.5 flex-shrink-0" />
                                <p className="text-xs text-amber-800">
                                    Your available balance (৳{availableBalance.toFixed(2)}) is below the minimum withdrawal amount of ৳{minWithdrawAmount}.
                                </p>
                            </div>
                        )}

                        {/* summary & submit */}
                        <div className="pt-6 border-t border-gray-100">
                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-5 mb-6">
                                <h4 className="text-sm font-semibold text-gray-900 mb-3">Withdrawal Summary</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Amount</span>
                                        <span className="font-semibold text-gray-900">৳{parseFloat(withdrawAmount || 0).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Processing Fee</span>
                                        <span className="font-semibold text-blue-600">Free</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Processing Time</span>
                                        <span className="font-semibold text-gray-900">
                                            {selectedMethod ? paymentMethods.find(m => m.id === selectedMethod).processingTime : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-indigo-200">
                                        <span className="font-semibold text-gray-900">You'll Receive</span>
                                        <span className="text-lg font-bold text-indigo-600">৳{parseFloat(withdrawAmount || 0).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                onClick={handleSubmit}
                                disabled={!withdrawAmount || !selectedMethod}
                                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FiSend /> Submit Withdrawal Request
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* ───── withdrawal history ───── */}
                <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Withdrawal History</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Track all your past withdrawal requests</p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <FiDownload className="text-sm" /> Export CSV
                        </motion.button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-t border-gray-100 bg-gray-50/60">
                                    {['Date', 'Amount', 'Method', 'Account', 'Status', 'Processing Time'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {historyLoading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-400">
                                            Loading withdrawal history...
                                        </td>
                                    </tr>
                                ) : withdrawHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-400">
                                            No withdrawal requests yet.
                                        </td>
                                    </tr>
                                ) : (
                                    <AnimatePresence>
                                        {withdrawHistory.map((withdrawal, i) => (
                                            <motion.tr
                                                key={withdrawal._id || i}
                                                layout
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ delay: i * 0.03 }}
                                                className="hover:bg-gray-50/50 transition-colors group"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <FiCalendar className="text-gray-400 text-sm" />
                                                        <span className="text-sm text-gray-600">{formatDate(withdrawal)}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-bold text-gray-900">৳{(parseFloat(withdrawal.amount) || 0).toFixed(2)}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-lg ${paymentMethods.find(m => m.name === withdrawal.method)?.bgColor || 'bg-gray-100'} flex items-center justify-center`}>
                                                            {paymentMethods.find(m => m.name === withdrawal.method)?.icon || <FiCreditCard className="text-gray-600 text-sm" />}
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-900">{withdrawal.method}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600 font-mono">{withdrawal.account}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <StatusBadge status={withdrawal.status} />
                                                    {withdrawal.status?.toLowerCase() === 'rejected' && withdrawal.reason && (
                                                        <p className="text-[10px] text-rose-500 mt-1 max-w-[160px]">{withdrawal.reason}</p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600">{withdrawal.processingTime || '—'}</span>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50/40">
                        <p className="text-xs text-gray-500">Showing {withdrawHistory.length} withdrawals</p>
                    </div>
                </motion.div>

                {/* ───── info banner ───── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4"
                >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FiInfo className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-sm mb-1">Withdrawal Information</h4>
                        <ul className="text-xs text-gray-600 leading-relaxed space-y-1">
                            <li>• Minimum withdrawal amount: <span className="font-semibold">৳{minWithdrawAmount}</span></li>
                            <li>• Maximum withdrawal amount: <span className="font-semibold">৳{maximumWithdrawAmount}</span></li>
                            <li>• Mobile banking (bKash, Nagad, Rocket, Upay): Processed within 1-2 hours</li>
                            <li>• Bank transfers: Processed within 2-3 business days</li>
                            <li>• Pending requests reduce your available balance until approved or rejected</li>
                            <li>• All withdrawals are subject to verification and approval</li>
                        </ul>
                    </div>
                </motion.div>

            </div>

            {/* ───── confirmation modal ───── */}
            <AnimatePresence>
                {showConfirmModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                        onClick={() => !submitting && setShowConfirmModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
                        >
                            <div className="text-center mb-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                                    className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mb-4 shadow-lg"
                                >
                                    <FiDollarSign className="text-white text-2xl" />
                                </motion.div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Withdrawal</h3>
                                <p className="text-sm text-gray-500">Please review the details before confirming</p>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Amount</span>
                                    <span className="font-bold text-gray-900">৳{parseFloat(withdrawAmount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Method</span>
                                    <span className="font-semibold text-gray-900">
                                        {paymentMethods.find(m => m.id === selectedMethod)?.name}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Account</span>
                                    <span className="font-mono text-gray-900">
                                        {selectedMethod === 'bank' ? formData.accountNumber : formData.phoneNumber}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                                    <span className="text-gray-600">Processing Time</span>
                                    <span className="font-semibold text-gray-900">
                                        {paymentMethods.find(m => m.id === selectedMethod)?.processingTime}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setShowConfirmModal(false)}
                                    disabled={submitting}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={confirmWithdrawal}
                                    disabled={submitting}
                                    className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                                                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                                            />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <FiCheck /> Confirm
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MakeWithdraw;