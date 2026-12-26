import React from 'react';
import { motion } from 'framer-motion';
import { FiTruck, FiPackage, FiZap, FiShoppingBag } from 'react-icons/fi';

const ShippingChargeDetails = () => {
    // Animation variants for the container and items
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: 'spring', stiffness: 100 }
        }
    };

    const categories = [
        {
            title: 'ক্যাটাগরিঃ এ',
            price: '৭৫০ টাকা / কেজি',
            icon: <FiPackage className="text-blue-500 w-6 h-6" />,
            desc: 'প্রতি কেজি জুতা, ব্যাগ, জুয়েলারী, যন্ত্রপাতি, স্টিকার, ইলেকট্রনিক্স, কম্পিউটার এক্সেসরীস, সিরামিক, ধাতব, চামরা, রাবার, প্লাস্টিক জাতীয় পন্য, ব্যাটারি ব্যাতিত খেলনা।',
            bg: 'bg-blue-50/50'
        },
        {
            title: 'ক্যাটাগরিঃ বি',
            price: '১১৫০ টাকা / কেজি',
            icon: <FiZap className="text-amber-500 w-6 h-6" />,
            desc: 'ব্যাটারি জাতীয় যেকোণ পন্য, ডুপ্লিকেট ব্রান্ড বা কপিঁ পন্য, বীজ, রাসায়নীক দ্রব্য, নেটওয়ার্কিং আইটেম, ম্যাগনেট বা লেজার জাতীয় পন্য।',
            bg: 'bg-amber-50/50'
        },
        {
            title: 'ক্যাটাগরিঃ সি',
            price: 'আইটেম ভিত্তিক রেট',
            icon: <FiShoppingBag className="text-blue-600 w-6 h-6" />,
            desc: 'পোশাক/গার্মেন্টস - ৭৫০৳, খাদ্যপণ্য - ১২০০৳, কিচেন নাইফ - ১২০০৳, তরল/কসমেটিক্স - ১১৫০৳, শুধু ব্যাটারি/পাওয়ার ব্যাংক - ১৩৫০৳, হিজাব/ওড়না - ৭৫০৳, পাউডার - ১২০০৳, সানগ্লাস - ৩৫০০৳, সি সি ক্যামেরা - ১৫০০৳, স্মার্ট ওয়াচ - ১২০০৳, সাধারণ ঘড়ি - ১১৫০৳, ব্লুটুথ হেডফোন - ১২০০৳।',
            bg: 'text-blue-600'
        }
    ];

    return (
        <div className="w-full  max-h-[70vh] overflow-y-auto font-sans antialiased text-slate-800">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 mb-10 border-b border-slate-100 pb-4"
            >
                <div className="p-2.5 bg-slate-100 rounded-xl text-slate-700">
                    <FiTruck className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">শিপিং চার্জ বিবরণী</h2>
                    <p className="text-sm text-slate-500 mt-0.5">পণ্য ক্যাটাগরি অনুযায়ী ডেলিভারি রেট</p>
                </div>
            </motion.div>

            {/* Cards Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-6 md:grid-cols-1"
            >
                {categories.map((category, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        className="group relative border border-slate-200/80 rounded-2xl p-6 bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                {/* Icon Wrapper */}
                                <div className={`p-3 rounded-xl shrink-0 ${category.bg}`}>
                                    {category.icon}
                                </div>

                                {/* Content */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
                                        {category.title}
                                    </h3>
                                    <p className="mt-2 text-slate-600 text-sm leading-relaxed max-w-2xl">
                                        {category.desc}
                                    </p>
                                </div>
                            </div>

                            {/* Pricing Tag */}
                            <div className="sm:text-right shrink-0 self-end sm:self-start bg-slate-50 border border-slate-100 rounded-xl px-4 py-2">
                                <span className="text-xs font-medium text-slate-400 block uppercase tracking-wider">চার্জ</span>
                                <span className="text-base font-semibold text-slate-900">{category.price}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default ShippingChargeDetails;