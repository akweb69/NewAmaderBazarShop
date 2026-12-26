import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaMoneyBillWave, FaUniversity, FaMobileAlt, FaPaperPlane,
    FaCheckCircle, FaExclamationTriangle, FaWallet, FaClock,
    FaArrowLeft, FaInfoCircle, FaSpinner,
    FaChevronDown
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';
import useGetUserData from '../NewResellar/Hooks/useGetUserData';
import { BsEye } from 'react-icons/bs';


const RefferIncomeWithdraw = () => {
    const { userData, userDataLoading, refetch } = useGetUserData();
    const myBalance = userData?.refferIncome || 0;

    const WithdrawMethod = ["bank transfer", "bkash", "nagad", "rocket", "upay"];
    const minimumWithdrawAmount = 100;
    const base_url = import.meta.env.VITE_BASE_URL;

    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [accountName, setAccountName] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [withdrawSectionOpen, setWithdrawSectionOpen] = useState(false);

    // withdraw requests----->
    const [withdrawRequests, setWithdrawRequests] = useState([]);
    const [requestDetails, setRequestDetails] = useState(null);
    const fetchWithdrawRequestbyEmail = async () => {
        const email = userData?.user?.email;
        if (!email) return;
        try {
            const res = await axios.get(`${base_url}/reffer_income_withdraw-request/${email}`);
            if (res?.data) {
                setWithdrawRequests(res.data);
            }
        } catch (err) {
            console.error("Failed to fetch withdraw requests:", err);
        }
    }
    useEffect(() => {
        fetchWithdrawRequestbyEmail();
    }, [userData]);

    const methodIcons = {
        'bank transfer': <FaUniversity className="text-xl" />,
        'bkash': <FaMobileAlt className="text-xl text-teal-500" />,
        'nagad': <FaMobileAlt className="text-xl text-orange-500" />,
        'rocket': <FaMobileAlt className="text-xl text-cyan-500" />,
        'upay': <FaMobileAlt className="text-xl text-blue-500" />,
    };

    const methodColors = {
        'bank transfer': 'from-blue-50 to-blue-100 border-blue-200 hover:border-blue-400',
        'bkash': 'from-teal-50 to-teal-100 border-teal-200 hover:border-teal-400',
        'nagad': 'from-orange-50 to-orange-100 border-orange-200 hover:border-orange-400',
        'rocket': 'from-cyan-50 to-cyan-100 border-cyan-200 hover:border-cyan-400',
        'upay': 'from-cyan-50 to-cyan-100 border-cyan-200 hover:border-cyan-400',
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!method) {
            toast.error('Please select a withdrawal method');
            return;
        }

        const withdrawAmount = parseFloat(amount);
        if (isNaN(withdrawAmount) || withdrawAmount < minimumWithdrawAmount) {
            toast.error(`Minimum withdrawal amount is ৳${minimumWithdrawAmount}`);
            return;
        }

        if (withdrawAmount > myBalance) {
            toast.error('Insufficient balance');
            return;
        }

        if (!accountNumber.trim()) {
            toast.error('Please enter your account/phone number');
            return;
        }

        if (!accountName.trim()) {
            toast.error('Please enter account holder name');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                email: userData?.user?.email,
                amount: withdrawAmount,
                method: method,
                accountNumber: accountNumber,
                accountName: accountName,
                requestDate: new Date().toISOString(),
                previousBalance: myBalance,
                status: 'pending',
            };

            const response = await axios.post(
                `${base_url}/reffer_income_withdraw-request`,
                payload
            );

            if (response.data) {
                refetch();
                setSuccess(true);
                fetchWithdrawRequestbyEmail();
                toast.success('Withdrawal request submitted successfully!');
                // Reset form
                setTimeout(() => {
                    setAmount('');
                    setMethod('');
                    setAccountNumber('');
                    setAccountName('');
                    setSuccess(false);
                }, 3000);
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Something went wrong. Please try again.';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    // Loading state
    if (userDataLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                    <FaSpinner className="text-4xl text-indigo-500" />
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30 py-6 px-4 sm:px-6 lg:px-8">
            <div className=" w-full">

                {/* Success Animation */}
                <AnimatePresence>
                    {success && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm"
                        >
                            <motion.div
                                initial={{ y: 50 }}
                                animate={{ y: 0 }}
                                className="bg-white rounded-3xl p-10 shadow-2xl text-center"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                >
                                    <FaCheckCircle className="text-7xl text-blue-600 mx-auto mb-4" />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">Request Submitted!</h3>
                                <p className="text-gray-500">Your withdrawal request has been sent successfully.</p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
                        Withdraw Funds
                    </h1>
                    <p className="text-gray-500 text-sm sm:text-base">
                        Transfer your referral earnings to your preferred account
                    </p>
                </motion.div>

                {/* Balance Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="bg-gradient-to-r from-indigo-500 via-cyan-500 to-teal-500 rounded-3xl p-6 sm:p-8 mb-8 shadow-xl shadow-indigo-200/50 relative overflow-hidden"
                >
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-white/80 mb-2">
                            <FaWallet className="text-lg" />
                            <span className="text-sm font-medium uppercase tracking-wider">Available Balance</span>
                        </div>
                        <motion.div
                            key={myBalance}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-4xl sm:text-5xl font-bold text-white mb-4"
                        >
                            ৳{myBalance.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                        </motion.div>
                        <div className="flex items-center gap-2 text-white/70 text-sm">
                            <FaInfoCircle />
                            <span>Minimum withdrawal: ৳{minimumWithdrawAmount}</span>
                        </div>
                    </div>
                </motion.div>

                {/* withdraw section visibility tooggle btn */}
                <div className="flex justify-end pb-5">
                    <motion.button
                        type="button"
                        onClick={() => setWithdrawSectionOpen(!withdrawSectionOpen)}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-2.5 bg-white/70 backdrop-blur-xl 
               border border-white/40 shadow-lg shadow-teal-500/10
               text-teal-700 px-5 py-2.5 rounded-2xl 
               hover:bg-white/90 hover:shadow-teal-500/20 transition-all duration-300 mb-2"
                    >
                        <div className="bg-gradient-to-br from-teal-400 to-cyan-500 p-2 rounded-lg text-white shadow-md">
                            <FaWallet className="text-sm" />
                        </div>
                        <span className="text-sm font-semibold uppercase tracking-wider"> Make Withdraw</span>
                        <motion.div animate={{ rotate: withdrawSectionOpen ? 180 : 0 }}>
                            <FaChevronDown className="text-xs text-teal-600" />
                        </motion.div>
                    </motion.button>
                </div>
                {
                    withdrawSectionOpen && (
                        <div className="">
                            {/* Form */}
                            <motion.form
                                onSubmit={handleSubmit}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="bg-white rounded-3xl shadow-lg shadow-gray-100 border border-gray-100 p-6 sm:p-8"
                            >
                                {/* Amount Section */}
                                <div className="mb-8">
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Withdrawal Amount
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">
                                            ৳
                                        </span>
                                        <input
                                            type="number"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-12 pr-4 py-4 text-2xl font-semibold bg-gray-50 border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-indigo-400 focus:bg-white transition-all duration-300 placeholder:text-gray-300"
                                        />
                                    </div>
                                    {amount && parseFloat(amount) > 0 && parseFloat(amount) < minimumWithdrawAmount && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-2 text-sm text-red-500 flex items-center gap-1"
                                        >
                                            <FaExclamationTriangle /> Minimum ৳{minimumWithdrawAmount} required
                                        </motion.p>
                                    )}
                                    {amount && parseFloat(amount) > myBalance && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-2 text-sm text-red-500 flex items-center gap-1"
                                        >
                                            <FaExclamationTriangle /> Insufficient balance
                                        </motion.p>
                                    )}
                                </div>

                                {/* Withdraw Method */}
                                <div className="mb-8">
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Select Withdrawal Method
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {WithdrawMethod.map((m, index) => (
                                            <motion.button
                                                type="button"
                                                key={m}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: index * 0.05 }}
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={() => setMethod(m)}
                                                className={`relative p-4 rounded-2xl border-2 bg-gradient-to-br transition-all duration-300 ${method === m
                                                    ? 'border-indigo-500 shadow-lg shadow-indigo-100 ring-2 ring-indigo-200'
                                                    : methodColors[m]
                                                    }`}
                                            >
                                                <div className="flex flex-col items-center gap-2">
                                                    <div className={`${method === m ? 'text-indigo-600' : 'text-gray-600'}`}>
                                                        {methodIcons[m]}
                                                    </div>
                                                    <span className={`text-xs font-semibold capitalize ${method === m ? 'text-indigo-600' : 'text-gray-600'
                                                        }`}>
                                                        {m}
                                                    </span>
                                                </div>
                                                {method === m && (
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        className="absolute top-2 right-2"
                                                    >
                                                        <FaCheckCircle className="text-indigo-500 text-sm" />
                                                    </motion.div>
                                                )}
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>

                                {/* Account Details */}
                                <AnimatePresence>
                                    {method && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="space-y-5 mb-8">
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        {method === 'bank transfer' ? 'Account Number' : 'Phone Number'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={accountNumber}
                                                        onChange={(e) => setAccountNumber(e.target.value)}
                                                        placeholder={method === 'bank transfer' ? 'Enter bank account number' : '01XXXXXXXXX'}
                                                        className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-indigo-400 focus:bg-white transition-all duration-300"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Account Holder Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={accountName}
                                                        onChange={(e) => setAccountName(e.target.value)}
                                                        placeholder="Enter full name"
                                                        className="w-full px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-indigo-400 focus:bg-white transition-all duration-300"
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Summary */}
                                <AnimatePresence>
                                    {amount && method && parseFloat(amount) >= minimumWithdrawAmount && parseFloat(amount) <= myBalance && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="bg-indigo-50 rounded-2xl p-5 mb-8 border border-indigo-100"
                                        >
                                            <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                                <FaInfoCircle className="text-indigo-500" />
                                                Withdrawal Summary
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Method</span>
                                                    <span className="font-medium text-gray-700 capitalize">{method}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Amount</span>
                                                    <span className="font-medium text-gray-700">৳{parseFloat(amount).toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Account</span>
                                                    <span className="font-medium text-gray-700">{accountNumber || '—'}</span>
                                                </div>
                                                <hr className="border-indigo-200" />
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Remaining Balance</span>
                                                    <span className="font-bold text-indigo-600">
                                                        ৳{(myBalance - parseFloat(amount || 0)).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Submit Button */}
                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    whileHover={{ scale: loading ? 1 : 1.01 }}
                                    whileTap={{ scale: loading ? 1 : 0.98 }}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-500 via-cyan-500 to-teal-500 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
                                >
                                    {loading ? (
                                        <>
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            >
                                                <FaSpinner />
                                            </motion.div>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <FaPaperPlane />
                                            Submit Withdrawal Request
                                        </>
                                    )}
                                </motion.button>

                                {/* Info Note */}
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.5 }}
                                    className="mt-6 flex items-start gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100"
                                >
                                    <FaClock className="text-amber-500 mt-0.5 flex-shrink-0" />
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                        Withdrawal requests are typically processed within <strong>24-48 hours</strong>.
                                        You will receive a notification once your request has been approved.
                                    </p>
                                </motion.div>
                            </motion.form>
                        </div>
                    )
                }

                {/* withdraw history---> */}
                <div className="w-full py-4">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm sm:text-base font-semibold">
                            Total Request: {withdrawRequests.length}
                        </h2>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Method
                                    </th>
                                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Account Number
                                    </th>
                                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Amount
                                    </th>
                                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-200 bg-white">
                                {withdrawRequests.map((request, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 lg:px-6 py-4 text-sm">
                                            {request.method}
                                        </td>

                                        <td className="px-4 lg:px-6 py-4 text-sm break-all">
                                            {request.accountNumber}
                                        </td>

                                        <td className="px-4 lg:px-6 py-4 text-sm">
                                            {request.amount} BDT
                                        </td>

                                        <td className="px-4 lg:px-6 py-4 text-sm">
                                            <span className="px-2 py-1 rounded-full text-xs bg-gray-100">
                                                {request.status}
                                            </span>
                                        </td>

                                        <td
                                            onClick={() => setRequestDetails(request)}
                                            className="px-4 lg:px-6 py-4 text-lg cursor-pointer">
                                            <BsEye />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="space-y-4 md:hidden">
                        {withdrawRequests.map((request, index) => (
                            <div
                                key={index}
                                className="border rounded-lg p-4 shadow-sm bg-white"
                            >
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">Method</span>
                                    <span>{request.method}</span>
                                </div>

                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">Account</span>
                                    <span className="break-all text-right">
                                        {request.accountNumber}
                                    </span>
                                </div>

                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">Amount</span>
                                    <span>{request.amount} BDT</span>
                                </div>

                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">Status</span>
                                    <span className="px-2 py-1 rounded-full text-xs bg-gray-100">
                                        {request.status}
                                    </span>
                                </div>

                                <div className="flex justify-end mt-3">
                                    <button
                                        onClick={() => setRequestDetails(request)}
                                        className="text-lg">
                                        <BsEye />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Details Modal */}
                    {
                        requestDetails !== null && (
                            <div className="w-full h-full fixed top-0 left-0 z-50 flex items-center justify-center text-blue-600 backdrop-blur-md">
                                <div className="space-y-4 border mx-3 md:mx-0 shadow md:shadow-xs border-teal-200 p-4 bg-white/60 rounded-lg w-full max-w-2xl">
                                    <h2 className="text-xl font-semibold border-b border-teal-500 pb-2">
                                        Withdrawal Request Details
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-medium">{requestDetails?.email}</p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Amount</p>
                                            <p className="font-medium text-blue-600">
                                                ৳ {requestDetails?.amount}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Payment Method</p>
                                            <p className="font-medium capitalize">
                                                {requestDetails?.method}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Account Number</p>
                                            <p className="font-medium">
                                                {requestDetails?.accountNumber}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Account Name</p>
                                            <p className="font-medium">
                                                {requestDetails?.accountName}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Previous Balance</p>
                                            <p className="font-medium">
                                                ৳ {requestDetails?.previousBalance}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Status</p>
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${requestDetails?.status === "pending"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : requestDetails?.status === "approved"
                                                        ? "text-blue-600 text-blue-600"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {requestDetails?.status}
                                            </span>
                                        </div>

                                        <div>
                                            <p className="text-sm text-gray-500">Request Date</p>
                                            <p className="font-medium">
                                                {new Date(requestDetails?.requestDate).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="md:col-span-2">
                                            <p className="text-sm text-gray-500">Request ID</p>
                                            <p className="font-mono text-sm break-all">
                                                {requestDetails?._id}
                                            </p>
                                        </div>

                                    </div>

                                    {/* close btn */}
                                    <div className="flex justify-end ">
                                        <div
                                            onClick={() => setRequestDetails(null)}
                                            className="w-fit px-4 p-2 rounded-md bg-yellow-400 text-md font-semibold cursor-pointer 0">
                                            Close
                                        </div>
                                    </div>
                                </div>


                            </div>
                        )
                    }

                </div>
            </div>
        </div>
    );
};

export default RefferIncomeWithdraw;