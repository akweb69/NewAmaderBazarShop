import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useGetUserData from '../Hooks/useGetUserData';
import axios from 'axios';
import toast from 'react-hot-toast';

const ReferralCodeOffer = () => {
    const { userData, userDataLoading } = useGetUserData();
    const [code, setCode] = useState('');
    const base_url = import.meta.env.VITE_BASE_URL;
    const [isLoading, setIsLoading] = useState(false);


    // Handle Apply Click
    const handleApply = async () => {
        // 1. Basic Frontend Validation
        if (!code.trim()) {
            toast.error("Please enter a referral code");
            return;
        }

        if (!userData?.user?.email) {
            toast.error("Please login to apply a referral code");
            return;
        }

        setIsLoading(true); // Start loading state

        try {
            const data = {
                code: code.trim(),
                email: userData.user.email,
                name: userData.user.displayName,
                photoURL: userData.user.photoURL,

            };

            // 2. API Call
            const apiRes = await axios.post(`${base_url}/refferal_code_check_for_get_offer`, data);

            // 3. Handle Success (Axios only reaches here if status is 2xx)
            if (apiRes.status === 200) {
                toast.success(`${apiRes.data.message} You got a ${apiRes.data.discount}% discount!`);
                setCode(""); // Clear the input field

                // Optional: Update your local user state here if you need to reflect the discount immediately
                // setUserData(prev => ({ ...prev, useReferralCode: data.code, referralDiscount: apiRes.data.discount }));
            }
        } catch (error) {
            // 4. Handle Errors (Axios throws an error for 400, 500, etc.)
            if (error.response && error.response.data) {
                // Show the specific message sent from the backend
                toast.error(error.response.data.message || "Failed to apply referral code");
            } else {
                // Fallback for network errors or server crashes
                toast.error("Something went wrong. Please try again.");
            }
        } finally {
            setIsLoading(false); // End loading state regardless of success/failure
        }
    };

    // Handle Enter Key Submission
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleApply();
        }
    };

    // Minimalistic Loading State
    if (userDataLoading) {
        return (
            <div className="p-2">
                <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            </div>
        );
    }

    return (
        <>
            {userData && !userData?.useReferralCode && (
                <motion.div
                    className="  w-full text-black max-w-[230px] mx-auto"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                    <div className="flex items-center justify-between flex-col bg-white border border-gray-200 rounded-xl  p-2 shadow-sm gap-4">

                        {/* Left Side: Icon & Text */}
                        <div className="flex items-center gap-3 min-w-0">
                            <motion.div
                                className="flex items-center justify-center w-10 h-10 rounded-lg text-blue-600 text-blue-600 shrink-0"
                                whileHover={{ scale: 1.05, backgroundColor: '#d1fae5' }}
                            >
                                {/* Clean Professional Tag Icon */}
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </motion.div>

                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-gray-800 truncate">Have a referral code?</h3>
                                <p className="text-xs text-gray-500 truncate">Apply it to get a discount</p>
                            </div>
                        </div>

                        {/* Right Side: Input & Button */}
                        <div className="flex items-center  shrink-0 ">
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter code"
                                aria-label="Referral code input"
                                className="w-28 sm:w-36 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:border-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400"
                            />

                            <motion.button
                                onClick={handleApply}
                                aria-label="Apply referral code"
                                className="px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-600 active:text-blue-600 transition-colors shadow-sm"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Apply
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            )}

            {
                userData?.useReferralCode && (
                    <div className="w-[235px] pb-2 bg-white">
                        <motion.div
                            className=" text-black w-[220px] mx-auto"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                        >
                            <div className="flex items-center justify-between flex-col bg-white border border-gray-200 rounded-xl p-3 shadow-sm gap-3">

                                {/* Top Section: Icon and Text */}
                                <div className="flex items-center gap-3 min-w-0 w-full">
                                    <motion.div
                                        className="flex items-center justify-center w-10 h-10 rounded-lg text-blue-600 text-blue-600 shrink-0"
                                        whileHover={{ scale: 1.05, backgroundColor: '#d1fae5' }}
                                    >
                                        {/* Clean Professional Tag Icon */}
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                        </svg>
                                    </motion.div>

                                    <div className="flex flex-col min-w-0">
                                        <p className="text-sm font-semibold text-gray-800 truncate">
                                            Referral Applied
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            Code: <span className="font-mono font-medium text-gray-700">{userData.useReferralCode}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Bottom Section: Discount Badge */}
                                {/* {userData?.referralDiscount && (
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="w-full text-blue-600 text-blue-600 text-xs font-bold py-1.5 px-2 rounded-lg text-center border border-blue-500/25"
                                    >
                                        🎉 {userData.referralDiscount}% Discount Applied!
                                    </motion.div>
                                )} */}
                            </div>
                        </motion.div>
                    </div>
                )
            }
        </>
    );
};

export default ReferralCodeOffer;