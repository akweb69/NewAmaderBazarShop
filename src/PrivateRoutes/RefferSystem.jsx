import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import {
    FiCopy, FiCheck, FiShare2, FiUsers, FiDollarSign, FiTrendingUp,
    FiGift, FiArrowRight, FiClock, FiCheckCircle, FiAlertCircle,
    FiMail, FiFacebook, FiTwitter, FiLinkedin, FiLink,
    FiAward, FiTarget, FiZap, FiChevronRight, FiDownload, FiInfo,
    FiRefreshCw, FiEye, FiEyeOff, FiPlus, FiUserPlus, FiStar,
    FiArrowUpRight, FiMoreVertical, FiSearch, FiFilter,
    FiShoppingBag
} from 'react-icons/fi';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { useAuth } from '../NewResellar/Context/MyContext';
import axios from 'axios';
import { HiSparkles } from 'react-icons/hi';
import { FaSync, FaUser } from 'react-icons/fa';


/* ───────────── mock data ───────────── */

const commissionData = [
    { month: 'Jan', earned: 120, pending: 45 },
    { month: 'Feb', earned: 185, pending: 60 },
    { month: 'Mar', earned: 240, pending: 80 },
    { month: 'Apr', earned: 310, pending: 95 },
    { month: 'May', earned: 420, pending: 120 },
    { month: 'Jun', earned: 580, pending: 145 },
];

const rewardTiers = [
    { level: 'Bronze', min: 0, max: 5, reward: '5% Commission', icon: '🥉', color: 'from-amber-600 to-amber-700', current: false },
    { level: 'Silver', min: 6, max: 15, reward: '8% Commission', icon: '🥈', color: 'from-gray-400 to-gray-500', current: false },
    { level: 'Gold', min: 16, max: 30, reward: '12% Commission + Bonus', icon: '🥇', color: 'from-yellow-400 to-yellow-600', current: true },
    { level: 'Platinum', min: 31, max: 999, reward: '15% Commission + VIP', icon: '💎', color: 'from-indigo-500 to-purple-600', current: false },
];

const howItWorks = [
    { step: 1, icon: <FiLink />, title: 'Share Your Link', desc: 'Copy your unique referral link and share it with friends', color: 'bg-indigo-50 text-indigo-600' },
    { step: 2, icon: <FiUserPlus />, title: 'Friends Sign Up', desc: 'They create an account using your referral code', color: 'text-blue-600 text-blue-600' },
    { step: 3, icon: <FiShoppingBag />, title: 'They Make Orders', desc: 'Your friends start selling and earning on the platform', color: 'bg-amber-50 text-amber-600' },
    { step: 4, icon: <FiDollarSign />, title: 'You Earn Commission', desc: 'Get rewarded for every successful order they make', color: 'bg-rose-50 text-rose-600' },
];

/* ───────────── animation variants ───────────── */
const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 16 } }
};

/* ───────────── status badge ───────────── */
const StatusBadge = ({ status }) => {
    const map = {
        Active: { bg: 'text-blue-600', text: 'text-blue-600', dot: 'text-blue-600' },
        Pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
        Inactive: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
    };
    const s = map[status] || map.Pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${status === 'Active' ? 'animate-pulse' : ''}`} />
            {status}
        </span>
    );
};

/* ───────────── stat card ───────────── */
const StatCard = ({ icon: Icon, label, value, subtext, color, delay }) => (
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
            <p className="text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
            {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
        </div>
    </motion.div>
);

/* ───────────── main component ───────────── */
const RefferSystem = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const { currentUser, currentUserLoading
    } = useAuth();
    const [RefferCodeInput, setRefferCodeInput] = React.useState('');
    const [hasReffercode, setHasReffercode] = React.useState(false);
    const [loadingChecking, setLoadingChecking] = React.useState(false);
    const [userRefferCode, setUserRefferCode] = React.useState('');
    const [copied, setCopied] = React.useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    const [showCode, setShowCode] = useState(true);
    const [creating, setCreating] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    // const running user===>
    const [runningUser, setRunningUser] = useState(null);
    const [referredUsers, setReferredUsers] = useState([]);

    useEffect(() => {
        if (!currentUser?.email) return;
        setLoadingChecking(true);
        axios.get(`${base_url}/users/${currentUser?.email}`)
            .then(res => {
                setHasReffercode(res.data.hasReffercode);
                setUserRefferCode(res.data.MyRefferCode);
                setLoadingChecking(false);
                setRunningUser(res.data);
                setReferredUsers(res.data.refferUsers || []);
            })
            .catch(() => {
                setLoadingChecking(false);
                toast.error('Failed to load referral data');
            });
    }, [currentUser, currentUserLoading, base_url]);

    const handleCreateRefferCode = async () => {
        if (!RefferCodeInput.trim() || RefferCodeInput.length < 3) {
            toast.error('Prefix must be at least 3 characters');
            return;
        }
        if (!/^[a-zA-Z0-9]+$/.test(RefferCodeInput)) {
            toast.error('Only letters and numbers allowed');
            return;
        }

        setCreating(true);
        const loadToast = toast.loading('Creating your referral code...');

        try {
            const Random4digit = Math.floor(Math.random() * 10000);
            const RefferCode = RefferCodeInput + Random4digit;
            const email = currentUser?.email;
            const patchData = { RefferCode, hasReffercode: true };

            const res = await axios.patch(`${base_url}/users/${email}`, patchData);
            if (res) {
                setHasReffercode(true);
                setUserRefferCode(RefferCode);
                setRefferCodeInput('');
                toast.dismiss(loadToast);
                toast.success('🎉 Referral code created successfully!', {
                    duration: 4000,
                    icon: '🚀',
                });
            }
        } catch (error) {
            toast.dismiss(loadToast);
            toast.error('Failed to create referral code');
        } finally {
            setCreating(false);
        }
    };

    const copyToClipboard = (text, type = 'code') => {
        navigator.clipboard.writeText(text);
        if (type === 'code') {
            setCopied(true);
            toast.success('Referral code copied!', { icon: '📋' });
            setTimeout(() => setCopied(false), 2000);
        } else {
            setCopiedLink(true);
            toast.success('Referral link copied!', { icon: '🔗' });
            setTimeout(() => setCopiedLink(false), 2000);
        }
    };

    const shareOnSocial = (platform) => {
        const text = `Join this amazing dropshipping platform using my referral code: ${userRefferCode}`;
        const url = encodeURIComponent(window.location.origin + `?ref=${userRefferCode}`);
        const encodedText = encodeURIComponent(text);

        const links = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${url}`,
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
            email: `mailto:?subject=Join me on Dropship&body=${encodedText}%20${url}`,
        };
        window.open(links[platform], '_blank');
        toast.success(`Opening ${platform}...`, { icon: '🚀' });
    };

    const referralLink = `${window.location.origin}?ref=${userRefferCode}`;

    const filteredUsers = (referredUsers || []).filter(u => {
        const matchesSearch = (u?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (u?.email || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === 'All' || u?.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    if (loadingChecking || currentUserLoading) {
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
                                Referral Program
                            </h1>
                            <motion.span
                                animate={{ rotate: [0, 15, -15, 0] }}
                                transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
                                className="text-2xl"
                            >
                                🎁
                            </motion.span>
                        </div>
                        <p className="text-gray-500 text-sm sm:text-base">Invite friends and earn commission on every order</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => window.location.reload()}
                            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <FaSync className="text-sm" /> Reload
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => copyToClipboard(userRefferCode, 'code')}
                            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all flex items-center gap-2"
                        >
                            <HiSparkles className="text-sm" /> Copy Referral Code
                        </motion.button>
                    </div>
                </motion.div>

                {/* ───── hero referral code card ───── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 rounded-3xl p-6 sm:p-8 text-white shadow-2xl shadow-indigo-500/20"
                >
                    {/* decorative elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/5 rounded-full" />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs font-medium mb-4 border border-white/20">
                                <HiSparkles className="text-amber-300" />
                                <span>Earn up to 15% commission</span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                                {hasReffercode ? 'Your Referral Code is Ready!' : 'Create Your Referral Code'}
                            </h2>
                            <p className="text-indigo-100 text-sm sm:text-base mb-6 max-w-md">
                                {hasReffercode
                                    ? 'Share it with friends and start earning commission on every successful order they make.'
                                    : 'Set up your unique referral code in seconds and start inviting friends to earn rewards.'}
                            </p>

                            {!hasReffercode && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="flex flex-col sm:flex-row gap-3"
                                >
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            value={RefferCodeInput}
                                            onChange={(e) => setRefferCodeInput(e.target.value.slice(0, 10))}
                                            placeholder="Enter prefix (e.g., JOHN)"
                                            maxLength={10}
                                            className="w-full px-4 py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-transparent transition-all"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-indigo-200">
                                            {RefferCodeInput.length}/10
                                        </span>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleCreateRefferCode}
                                        disabled={creating}
                                        className="px-6 py-3.5 bg-white text-indigo-700 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {creating ? (
                                            <>
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                                                    className="w-4 h-4 border-2 border-indigo-300 border-t-indigo-700 rounded-full"
                                                />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <FiPlus className="text-sm" /> Create Code
                                            </>
                                        )}
                                    </motion.button>
                                </motion.div>
                            )}
                        </div>

                        {hasReffercode && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6"
                            >
                                <p className="text-xs font-medium text-indigo-200 uppercase tracking-wider mb-2">Your Referral Code</p>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex-1 bg-white/10 rounded-xl px-4 py-3 border border-white/10">
                                        <p className="text-2xl sm:text-3xl font-bold tracking-wider font-mono">
                                            {showCode ? userRefferCode : '••••••••'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setShowCode(!showCode)}
                                        className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                                    >
                                        {showCode ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => copyToClipboard(userRefferCode, 'code')}
                                        className="flex-1 min-w-[120px] px-4 py-2.5 bg-white text-indigo-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
                                    >
                                        {copied ? <><FiCheck /> Copied!</> : <><FiCopy /> Copy Code</>}
                                    </motion.button>
                                    {/* <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => copyToClipboard(referralLink, 'link')}
                                        className="flex-1 min-w-[120px] px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                                    >
                                        {copiedLink ? <><FiCheck /> Copied!</> : <><FiLink /> Copy Link</>}
                                    </motion.button> */}
                                </div>

                                {/* social share */}
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <p className="text-xs text-indigo-200 mb-2">Share via</p>
                                    <div className="flex gap-2">
                                        {[
                                            { icon: <FiFacebook />, key: 'facebook', bg: 'hover:bg-blue-500' },
                                            { icon: <FiTwitter />, key: 'twitter', bg: 'hover:bg-sky-500' },
                                            { icon: <FiLinkedin />, key: 'linkedin', bg: 'hover:bg-blue-700' },
                                            { icon: <FiMail />, key: 'email', bg: 'hover:bg-rose-500' },
                                        ].map(s => (
                                            <motion.button
                                                key={s.key}
                                                whileHover={{ scale: 1.1, y: -2 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => shareOnSocial(s.key)}
                                                className={`w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors ${s.bg}`}
                                            >
                                                {s.icon}
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                {/* ───── stats grid ───── */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
                >
                    <StatCard icon={FiUsers} label="Total Referrals" value={runningUser ? runningUser?.refferUsers?.length : 0} subtext="+3 this week" color="from-indigo-500 to-indigo-600" />
                    <StatCard icon={FiDollarSign} label="Total Earned" value={`BDT ${runningUser ? runningUser?.refferIncome : 0}`} subtext="Lifetime earnings" color="text-blue-600 text-blue-600" />
                    <StatCard icon={FiClock} label="Pending Payout" value="BDT 0" subtext="Processes in 7 days" color="from-amber-500 to-amber-600" />
                    <StatCard icon={FiTrendingUp} label="Conversion Rate" value="87%" subtext="+12% vs last month" color="from-rose-500 to-rose-600" />
                </motion.div>

                {/* ───── referred users table ───── */}
                <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Referred Users</h3>
                            <p className="text-sm text-gray-500 mt-0.5">People who joined using your code</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search users..."
                                    className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all w-48"
                                />
                            </div>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all cursor-pointer"
                            >
                                <option>All</option>
                                <option>Active</option>
                                <option>Pending</option>
                                <option>Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-t border-gray-100 bg-gray-50/60">
                                    {['User', 'Joined', 'Discount', 'Status'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                <AnimatePresence>
                                    {filteredUsers.map((user, i) => (
                                        <motion.tr
                                            key={user.id}
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ delay: i * 0.03 }}
                                            className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-lg">
                                                        {user.photo ? (
                                                            <img src={user.photo} className='w-full rounded-xl object-cover' alt="" />
                                                        )
                                                            : (
                                                                <FaUser className="text-indigo-600" />
                                                            )
                                                        }
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                                                        <p className="text-xs text-gray-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-gray-600">{new Date(user.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                                {/* time */}
                                                <p className="text-xs text-gray-400">{new Date(user.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })}</p>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    <span className="text-sm font-bold text-blue-600">{user.discount}</span>
                                                    <span className="text-xs text-gray-400">%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={user.status} />
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                        {filteredUsers.length === 0 && (
                            <div className="py-12 text-center">
                                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                    <FiUsers className="text-gray-400 text-2xl" />
                                </div>
                                <p className="text-sm font-medium text-gray-900">No users found</p>
                                <p className="text-xs text-gray-500 mt-1">Try adjusting your search or filter</p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50/40">
                        <p className="text-xs text-gray-500">Showing {filteredUsers.length} of {referredUsers.length} users</p>
                        <div className="flex items-center gap-1">
                            <button className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-white rounded-lg transition-colors">Previous</button>
                            <button className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg">1</button>
                            <button className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-white rounded-lg transition-colors">2</button>
                            <button className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-white rounded-lg transition-colors">Next</button>
                        </div>
                    </div>
                </motion.div>

                {/* ───── how it works ───── */}
                <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">How It Works</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Start earning in 4 simple steps</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {howItWorks.map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ y: -4 }}
                                className="relative p-5 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all group"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center text-lg`}>
                                        {item.icon}
                                    </div>
                                    <span className="text-xs font-bold text-gray-300">0{i + 1}</span>
                                </div>
                                <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                                {i < howItWorks.length - 1 && (
                                    <FiChevronRight className="hidden lg:block absolute top-1/2 -right-3 text-gray-300 text-lg" />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* ───── commission chart + reward tiers ───── */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 xl:grid-cols-3 gap-5"
                >
                    {/* commission chart */}
                    <motion.div variants={itemVariants} className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Commission Earnings</h3>
                                <p className="text-sm text-gray-500 mt-0.5">Monthly earnings breakdown</p>
                            </div>
                            <div className="flex items-center gap-4 text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-indigo-500" />
                                    <span className="text-gray-600">Earned</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                                    <span className="text-gray-600">Pending</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={commissionData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `$${v}`} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', fontSize: '13px' }}
                                        formatter={(v) => `$${v}`}
                                    />
                                    <Bar dataKey="earned" fill="#6366F1" radius={[8, 8, 0, 0]} />
                                    <Bar dataKey="pending" fill="#FBBF24" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* reward tiers */}
                    <motion.div variants={itemVariants} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                        <div className="mb-5">
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-lg font-bold text-gray-900">Reward Tiers</h3>
                                <FiAward className="text-amber-500" />
                            </div>
                            <p className="text-sm text-gray-500">Level up for better rewards</p>
                        </div>
                        <div className="space-y-3">
                            {rewardTiers.map((tier, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ scale: 1.02 }}
                                    className={`relative p-4 rounded-xl border-2 transition-all cursor-pointer ${tier.current
                                        ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-md'
                                        : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                >
                                    {tier.current && (
                                        <span className="absolute -top-2 right-3 px-2 py-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold rounded-full">
                                            CURRENT
                                        </span>
                                    )}
                                    <div className="flex items-center gap-3">
                                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tier.color} flex items-center justify-center text-xl shadow-md`}>
                                            {tier.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-bold text-gray-900">{tier.level}</p>
                                                <p className="text-xs text-gray-400">({tier.min}{tier.max < 999 ? `-${tier.max}` : '+'} referrals)</p>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-0.5">{tier.reward}</p>
                                        </div>
                                        {tier.current && <FiCheckCircle className="text-indigo-600 text-lg" />}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>



                {/* ───── info banner ───── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4"
                >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <FiInfo className="text-amber-600" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-sm mb-1">Referral Terms & Conditions</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Commissions are paid out 7 days after the referred user's first successful order. Minimum payout threshold is $50.
                            Fraudulent referrals will result in account suspension. View full <a href="#" className="text-indigo-600 font-semibold hover:underline">terms & conditions</a>.
                        </p>
                    </div>
                </motion.div>

            </div>
        </motion.div>
    );
};

export default RefferSystem;