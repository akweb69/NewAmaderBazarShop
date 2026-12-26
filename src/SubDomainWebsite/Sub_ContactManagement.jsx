import React, { useState, useEffect } from 'react';
import { useAuth } from '../NewResellar/Context/MyContext';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
    FiMail, FiPhone, FiMapPin, FiLink, FiSave, FiEdit3, FiMessageSquare
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const Sub_ContactManagement = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const { currentUser, currentUserLoading } = useAuth();
    const email = currentUser?.email;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [contactData, setContactData] = useState({
        pageTitle: '',
        pageSubtitle: '',
        pageDescription: '',
        supportEmail: '',
        generalEmail: '',
        phone: '',
        whatsapp: '',
        address: '',
        mapLink: ''
    });

    useEffect(() => {
        if (email) {
            fetchContactData();
        } else {
            setLoading(false);
        }
    }, [email]);

    const fetchContactData = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${base_url}/subdomain_website_data/${email}`);
            const result = await response.json();
            if (result && result.contactData) {
                setContactData(prev => ({ ...prev, ...result.contactData }));
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load contact data");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setContactData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error("User email not found");
            return;
        }

        try {
            setSaving(true);
            const response = await fetch(`${base_url}/sub_website_contact_data/${email}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(contactData),
            });
            const result = await response.json();

            if (result.acknowledged) {
                toast.success("Contact information saved successfully!");
            } else {
                toast.error("Failed to save information");
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred while saving");
        } finally {
            setSaving(false);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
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

    if (currentUserLoading || loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-gray-100 border-t-gray-900 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium text-sm">Loading contact details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 w-11/12 mx-auto p-4 ">
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

            <motion.div
                className=""
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Contact Management</h1>
                    <p className="text-gray-500 mt-2">Manage how your customers can reach you.</p>
                </div>

                <form onSubmit={handleSave}>
                    <motion.div
                        className="space-y-8"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {/* Page Header Section */}
                        <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    <FiEdit3 size={20} />
                                </div>
                                <h2 className="text-xl font-semibold text-gray-800">Page Header</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField
                                    label="Contact Page Title"
                                    name="pageTitle"
                                    value={contactData.pageTitle}
                                    onChange={handleChange}
                                    placeholder="e.g. Get in Touch"
                                />
                                <InputField
                                    label="Contact Page Subtitle"
                                    name="pageSubtitle"
                                    value={contactData.pageSubtitle}
                                    onChange={handleChange}
                                    placeholder="e.g. We'd love to hear from you"
                                />
                                <div className="md:col-span-2">
                                    <TextAreaField
                                        label="Page Description"
                                        name="pageDescription"
                                        value={contactData.pageDescription}
                                        onChange={handleChange}
                                        placeholder="A brief description for your contact page..."
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Contact Information Section */}
                        <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 text-blue-600 text-blue-600 rounded-lg">
                                    <FiMessageSquare size={20} />
                                </div>
                                <h2 className="text-xl font-semibold text-gray-800">Contact Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputField
                                    label="Support Email"
                                    name="supportEmail"
                                    type="email"
                                    value={contactData.supportEmail}
                                    onChange={handleChange}
                                    placeholder="support@example.com"
                                    icon={<FiMail className="text-gray-400" />}
                                />
                                <InputField
                                    label="General Email"
                                    name="generalEmail"
                                    type="email"
                                    value={contactData.generalEmail}
                                    onChange={handleChange}
                                    placeholder="info@example.com"
                                    icon={<FiMail className="text-gray-400" />}
                                />
                                <InputField
                                    label="Phone Number"
                                    name="phone"
                                    value={contactData.phone}
                                    onChange={handleChange}
                                    placeholder="+1 234 567 890"
                                    icon={<FiPhone className="text-gray-400" />}
                                />
                                <InputField
                                    label="WhatsApp Number"
                                    name="whatsapp"
                                    value={contactData.whatsapp}
                                    onChange={handleChange}
                                    placeholder="+1 234 567 890"
                                    icon={<FaWhatsapp className="text-gray-400" />}
                                />
                            </div>
                        </motion.div>

                        {/* Location Section */}
                        <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                    <FiMapPin size={20} />
                                </div>
                                <h2 className="text-xl font-semibold text-gray-800">Location Details</h2>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <TextAreaField
                                    label="Physical Address"
                                    name="address"
                                    value={contactData.address}
                                    onChange={handleChange}
                                    placeholder="123 Business Rd, City, Country"
                                    icon={<FiMapPin className="text-gray-400" />}
                                />
                                <InputField
                                    label="Google Map Link"
                                    name="mapLink"
                                    type="url"
                                    value={contactData.mapLink}
                                    onChange={handleChange}
                                    placeholder="https://maps.google.com/..."
                                    icon={<FiLink className="text-gray-400" />}
                                />
                            </div>
                        </motion.div>

                        {/* Save Button */}
                        <motion.div variants={itemVariants} className="flex justify-end pb-8">
                            <button
                                type="submit"
                                disabled={saving}
                                className={`flex items-center gap-2 px-8 py-3 bg-gray-900 text-white font-medium rounded-lg shadow-sm hover:bg-gray-800 transition-all duration-200 ${saving ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-md'}`}
                            >
                                {saving ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </motion.div>
                    </motion.div>
                </form>
            </motion.div>
        </div>
    );
};

// Reusable Input Field Component
const InputField = ({ label, name, value, onChange, placeholder, type = "text", icon }) => (
    <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="relative">
            {icon && (
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {icon}
                </div>
            )}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200`}
            />
        </div>
    </div>
);

// Reusable TextArea Field Component
const TextAreaField = ({ label, name, value, onChange, placeholder, icon }) => (
    <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="relative">
            {icon && (
                <div className="absolute top-3 left-0 pl-3 pointer-events-none">
                    {icon}
                </div>
            )}
            <textarea
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows={icon ? 3 : 4}
                className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 resize-none`}
            />
        </div>
    </div>
);

export default Sub_ContactManagement;