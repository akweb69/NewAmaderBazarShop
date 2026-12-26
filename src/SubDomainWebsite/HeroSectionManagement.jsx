import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
    FaFacebook,
    FaTwitter,
    FaInstagram,
    FaLinkedin,
    FaYoutube,
    FaPlus,
    FaTrash,
    FaSave,
    FaSpinner,
    FaImage,
    FaLink,
    FaGlobe,
    FaTimes,
    FaUpload,
    FaSync,
    FaChevronLeft,
    FaChevronRight,
} from 'react-icons/fa';
import { useAuth } from '../NewResellar/Context/MyContext';

const HeroSectionManagement = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const imgbb_api_key = import.meta.env.VITE_IMGBB_API_KEY;
    const { currentUser, currentUserLoading } = useAuth();

    // ─── State ────────────────────────────────────────────────
    const [sliders, setSliders] = useState([]);
    const [logo, setLogo] = useState(null);
    const [footerText, setFooterText] = useState('');
    const [socialMedia, setSocialMedia] = useState({
        facebook: '',
        twitter: '',
        instagram: '',
        linkedin: '',
        youtube: ''
    });
    const [footerLogo, setFooterLogo] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [existingDataId, setExistingDataId] = useState(null);

    const [currentSlide, setCurrentSlide] = useState(0);

    const [newSliderImage, setNewSliderImage] = useState(null);
    const [newSliderPreview, setNewSliderPreview] = useState(null);

    const [logoPreview, setLogoPreview] = useState(null);
    const [footerLogoPreview, setFooterLogoPreview] = useState(null);

    const sliderImageRef = useRef(null);
    const logoImageRef = useRef(null);
    const footerLogoImageRef = useRef(null);

    // ─── Fetch Data ───────────────────────────────────────────
    useEffect(() => {
        if (!currentUserLoading && currentUser?.email) {
            fetchAllData();
        } else if (!currentUserLoading && !currentUser?.email) {
            setLoading(false);
            toast.error('Please login to manage hero section');
        }
    }, [currentUser, currentUserLoading]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `${base_url}/subdomain_website_data/${currentUser?.email}`
            );

            // API findOne returns a single object, not an array
            if (response.data) {
                const data = response.data;
                setExistingDataId(data._id);

                if (data.sliders) setSliders(data.sliders);
                if (data.logo) {
                    setLogo(data.logo);
                    setLogoPreview(data.logo);
                }
                if (data.footerLogo) {
                    setFooterLogo(data.footerLogo);
                    setFooterLogoPreview(data.footerLogo);
                }
                if (data.footerText) setFooterText(data.footerText);
                if (data.socialMedia) {
                    setSocialMedia({
                        facebook: data.socialMedia.facebook || '',
                        twitter: data.socialMedia.twitter || '',
                        instagram: data.socialMedia.instagram || '',
                        linkedin: data.socialMedia.linkedin || '',
                        youtube: data.socialMedia.youtube || ''
                    });
                }

                // toast.success('Data loaded successfully');
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            if (error.response?.status !== 404) {
                toast.error('Failed to load data');
            }
        } finally {
            setLoading(false);
        }
    };

    // ─── Image Upload to ImgBB ─────────────────────────────────
    const uploadToImgBB = async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        try {
            setUploading(true);
            const response = await axios.post(
                `https://api.imgbb.com/1/upload?key=${imgbb_api_key}`,
                formData
            );
            return response.data.data.url;
        } catch (error) {
            console.error('ImgBB upload error:', error);
            toast.error('Image upload failed');
            return null;
        } finally {
            setUploading(false);
        }
    };

    // ─── Slider Image Upload ──────────────────────────────────
    const handleSliderImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNewSliderImage(file);
            setNewSliderPreview(URL.createObjectURL(file));
        }
    };

    const addSlider = async () => {
        if (!newSliderImage) {
            toast.error('Please select an image');
            return;
        }

        try {
            setUploading(true);
            const imageUrl = await uploadToImgBB(newSliderImage);
            if (!imageUrl) return;

            setSliders([...sliders, { image: imageUrl }]);
            setNewSliderImage(null);
            setNewSliderPreview(null);
            if (sliderImageRef.current) sliderImageRef.current.value = '';
            toast.success('Slider added successfully');
        } catch (error) {
            console.error('Error adding slider:', error);
            toast.error('Failed to add slider');
        } finally {
            setUploading(false);
        }
    };

    const deleteSlider = (index) => {
        if (!window.confirm('Are you sure you want to delete this slider?')) return;
        setSliders(sliders.filter((_, i) => i !== index));
        toast.success('Slider deleted');
    };

    const moveSlider = (index, direction) => {
        const newSliders = [...sliders];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newSliders.length) return;

        [newSliders[index], newSliders[targetIndex]] = [newSliders[targetIndex], newSliders[index]];
        setSliders(newSliders);
    };

    // ─── Logo Upload ──────────────────────────────────────────
    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogo(file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    // ─── Footer Logo Upload ──────────────────────────────────
    const handleFooterLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFooterLogo(file);
            setFooterLogoPreview(URL.createObjectURL(file));
        }
    };

    // ─── Social Media ─────────────────────────────────────────
    const handleSocialChange = (platform, value) => {
        setSocialMedia({ ...socialMedia, [platform]: value });
    };

    // ─── Save All Data ────────────────────────────────────────
    const saveAllData = async () => {
        if (!currentUser?.email) {
            toast.error('Please login to save data');
            return;
        }

        try {
            setSaving(true);

            // Upload logo if it's a file
            let logoUrl = logoPreview;
            if (logo instanceof File) {
                logoUrl = await uploadToImgBB(logo);
                if (!logoUrl) return;
                setLogo(logoUrl);
                setLogoPreview(logoUrl);
            }

            // Upload footer logo if it's a file
            let footerLogoUrl = footerLogoPreview;
            if (footerLogo instanceof File) {
                footerLogoUrl = await uploadToImgBB(footerLogo);
                if (!footerLogoUrl) return;
                setFooterLogo(footerLogoUrl);
                setFooterLogoPreview(footerLogoUrl);
            }

            const finalData = {
                email: currentUser?.email,
                sliders: sliders,
                logo: logoUrl,
                footerLogo: footerLogoUrl,
                footerText: footerText,
                socialMedia: socialMedia
            };

            let response;
            if (existingDataId) {
                response = await axios.patch(
                    `${base_url}/subdomain_website_data/${existingDataId}`,
                    finalData
                );
                toast.success('Data updated successfully');
            } else {
                response = await axios.post(
                    `${base_url}/subdomain_website_data`,
                    finalData
                );
                if (response.data.insertedId) {
                    setExistingDataId(response.data.insertedId);
                }
                toast.success('Data saved successfully');
            }
        } catch (error) {
            console.error('Error saving data:', error);
            toast.error('Failed to save data');
        } finally {
            setSaving(false);
        }
    };

    // ─── Auto Slider for Preview ──────────────────────────────
    useEffect(() => {
        if (sliders.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % sliders.length);
        }, 4000);
        return () => clearInterval(interval);
    }, [sliders.length]);

    const socialIcons = {
        facebook: <FaFacebook className="text-blue-600" />,
        twitter: <FaTwitter className="text-sky-500" />,
        instagram: <FaInstagram className="text-pink-500" />,
        linkedin: <FaLinkedin className="text-blue-700" />,
        youtube: <FaYoutube className="text-red-600" />
    };

    // ─── Loading Skeleton ─────────────────────────────────────
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">

                <div className="text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 border-4 border-gray-200 border-t-blue-600 rounded-full"
                    />
                    <p className="text-gray-600 font-medium text-base sm:text-lg">Loading Dashboard...</p>
                    <p className="text-gray-400 text-xs sm:text-sm mt-1">Please wait a moment</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24">


            {/* Floating Refetch Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={fetchAllData}
                className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 p-3 sm:p-4 bg-white text-blue-600 rounded-full shadow-xl hover:shadow-2xl border border-gray-100 transition-all"
                title="Refresh Data"
            >
                <FaSync className={loading ? 'animate-spin' : ''} size={20} />
            </motion.button>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <div className="space-y-6 sm:space-y-8">

                    {/* Page Title */}
                    <div className="text-center mb-6 sm:mb-8">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Website Builder</h1>
                        <p className="text-gray-500 mt-2 text-sm sm:text-base">Manage your hero section, logos, and footer</p>
                    </div>

                    {/* ═══ SLIDERS SECTION ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-r text-blue-600 to-purple-50">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaImage className="text-blue-600" />
                                Hero Sliders
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Upload images for your hero slider carousel
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-6">
                            {/* Add New Slider */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Add New Slider Image
                                </label>
                                <div
                                    onClick={() => sliderImageRef.current?.click()}
                                    className="border-2 border-dashed border-gray-200 rounded-xl p-4 sm:p-6 text-center cursor-pointer hover:from-blue-600 hover:to-blue-700 transition-all"
                                >
                                    {newSliderPreview ? (
                                        <div className="relative">
                                            <img
                                                src={newSliderPreview}
                                                alt="Preview"
                                                className="w-full h-32 sm:h-48 object-cover rounded-lg"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setNewSliderImage(null);
                                                    setNewSliderPreview(null);
                                                }}
                                                className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                                            >
                                                <FaTimes size={12} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="py-6 sm:py-8">
                                            <FaUpload className="mx-auto text-2xl sm:text-3xl text-gray-400 mb-3" />
                                            <p className="text-gray-500 font-medium text-sm sm:text-base">
                                                Click to upload slider image
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Recommended: 1920×600px
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <input
                                    ref={sliderImageRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleSliderImageChange}
                                    className="hidden"
                                />

                                {newSliderImage && (
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={addSlider}
                                        disabled={uploading}
                                        className="mt-4 w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                                    >
                                        {uploading ? (
                                            <>
                                                <FaSpinner className="animate-spin" />
                                                Uploading...
                                            </>
                                        ) : (
                                            <>
                                                <FaPlus />
                                                Add Slider
                                            </>
                                        )}
                                    </motion.button>
                                )}
                            </div>

                            {/* Existing Sliders */}
                            {sliders.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                                        Existing Sliders ({sliders.length})
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                                        {sliders.map((slider, index) => (
                                            <motion.div
                                                key={index}
                                                layout
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="relative group border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-all"
                                            >
                                                <img
                                                    src={slider.image}
                                                    alt={`Slider ${index + 1}`}
                                                    className="w-full h-24 sm:h-32 object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-1 sm:gap-2 opacity-0 group-hover:opacity-100">
                                                    <button
                                                        onClick={() => moveSlider(index, 'up')}
                                                        disabled={index === 0}
                                                        className="p-1.5 sm:p-2 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-all"
                                                        title="Move up"
                                                    >
                                                        <FaChevronLeft size={10} className="rotate-90" />
                                                    </button>
                                                    <button
                                                        onClick={() => moveSlider(index, 'down')}
                                                        disabled={index === sliders.length - 1}
                                                        className="p-1.5 sm:p-2 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-all"
                                                        title="Move down"
                                                    >
                                                        <FaChevronRight size={10} className="rotate-90" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteSlider(index)}
                                                        className="p-1.5 sm:p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                                                        title="Delete"
                                                    >
                                                        <FaTrash size={10} />
                                                    </button>
                                                </div>
                                                <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                                                    #{index + 1}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Live Slider Preview */}
                            {sliders.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <FaGlobe className="text-blue-600" />
                                        Live Slider Preview
                                    </h3>
                                    <div className="relative h-48 sm:h-64 md:h-80 lg:h-96 bg-gray-900 rounded-xl overflow-hidden shadow-lg">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={currentSlide}
                                                initial={{ opacity: 0, scale: 1.05 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.5 }}
                                                className="absolute inset-0"
                                            >
                                                <img
                                                    src={sliders[currentSlide]?.image}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            </motion.div>
                                        </AnimatePresence>

                                        {sliders.length > 1 && (
                                            <>
                                                <button
                                                    onClick={() => setCurrentSlide((prev) => (prev - 1 + sliders.length) % sliders.length)}
                                                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all"
                                                >
                                                    <FaChevronLeft />
                                                </button>
                                                <button
                                                    onClick={() => setCurrentSlide((prev) => (prev + 1) % sliders.length)}
                                                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all"
                                                >
                                                    <FaChevronRight />
                                                </button>
                                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                                                    {sliders.map((_, i) => (
                                                        <button
                                                            key={i}
                                                            onClick={() => setCurrentSlide(i)}
                                                            className={`h-2 rounded-full transition-all ${i === currentSlide
                                                                ? 'bg-white w-8'
                                                                : 'bg-white/40 w-2 hover:bg-white/60'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ LOGO SECTION ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-50 to-cyan-50">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaImage className="text-teal-600" />
                                Site Logo
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Upload your website logo
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    {logoPreview ? 'Change Logo' : 'Upload Logo'}
                                </label>
                                <div
                                    onClick={() => logoImageRef.current?.click()}
                                    className="border-2 border-dashed border-gray-200 rounded-xl p-6 sm:p-8 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-all"
                                >
                                    <div>
                                        <FaUpload className="mx-auto text-2xl sm:text-3xl text-gray-400 mb-3" />
                                        <p className="text-gray-500 font-medium text-sm sm:text-base">
                                            Click to upload logo
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            PNG, SVG or JPG • Recommended: 200×60px
                                        </p>
                                    </div>
                                </div>
                                <input
                                    ref={logoImageRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="hidden"
                                />
                            </div>

                            {/* Live Logo Preview */}
                            {logoPreview && (
                                <div className="pt-6 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <FaGlobe className="text-teal-600" />
                                        Live Header Preview
                                    </h3>
                                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                        <div className="bg-white px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between border-b border-gray-100">
                                            <img src={logoPreview} alt="Logo" className="h-8 sm:h-10 object-contain" />
                                            <div className="hidden sm:flex gap-4">
                                                <div className="h-3 w-12 bg-gray-200 rounded"></div>
                                                <div className="h-3 w-12 bg-gray-200 rounded"></div>
                                                <div className="h-3 w-12 bg-gray-200 rounded"></div>
                                            </div>
                                            <div className="h-8 w-20 sm:w-24 bg-teal-500 rounded-lg"></div>
                                        </div>
                                        <div className="h-24 sm:h-32 bg-gradient-to-r from-gray-50 to-gray-100 flex items-center justify-center">
                                            <p className="text-gray-400 text-xs sm:text-sm">Website Content Area</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ FOOTER LOGO SECTION ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-50 text-blue-600">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaImage className="text-teal-600" />
                                Footer Logo
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Upload logo specifically for the footer section
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    {footerLogoPreview ? 'Change Footer Logo' : 'Upload Footer Logo'}
                                </label>
                                <div
                                    onClick={() => footerLogoImageRef.current?.click()}
                                    className="border-2 border-dashed border-gray-200 rounded-xl p-6 sm:p-8 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-all"
                                >
                                    <div>
                                        <FaUpload className="mx-auto text-2xl sm:text-3xl text-gray-400 mb-3" />
                                        <p className="text-gray-500 font-medium text-sm sm:text-base">
                                            Click to upload footer logo
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            PNG, SVG or JPG • Recommended: 160×50px
                                        </p>
                                    </div>
                                </div>
                                <input
                                    ref={footerLogoImageRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFooterLogoChange}
                                    className="hidden"
                                />
                            </div>

                            {/* Live Footer Logo Preview */}
                            {footerLogoPreview && (
                                <div className="pt-6 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <FaGlobe className="text-teal-600" />
                                        Live Footer Preview
                                    </h3>
                                    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg p-4 sm:p-8 flex items-center justify-center">
                                        <img
                                            src={footerLogoPreview}
                                            alt="Footer Logo"
                                            className="h-8 sm:h-10 object-contain brightness-0 invert"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ FOOTER TEXT SECTION ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-500 to-blue-600">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaLink className="text-blue-600" />
                                Footer Text
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Manage your website footer text content
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Footer Text Content
                                </label>
                                <textarea
                                    value={footerText}
                                    onChange={(e) => setFooterText(e.target.value)}
                                    placeholder="Enter footer text, e.g., © 2026 Your Company. All rights reserved."
                                    rows={4}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-transparent outline-none transition-all text-sm resize-none"
                                />
                                <p className="text-xs text-gray-400 mt-2">
                                    {footerText.length} characters
                                </p>
                            </div>

                            {/* Live Footer Text Preview */}
                            {footerText && (
                                <div className="pt-6 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <FaGlobe className="text-blue-600" />
                                        Live Footer Text Preview
                                    </h3>
                                    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg p-4 sm:p-6 text-center">
                                        <p className="text-gray-400 text-xs sm:text-sm">{footerText}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ SOCIAL MEDIA SECTION ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaLink className="text-purple-600" />
                                Social Media Links
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                Manage your social media profile links
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-5">
                            {Object.entries(socialMedia).map(([platform, url]) => (
                                <motion.div
                                    key={platform}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: Object.keys(socialMedia).indexOf(platform) * 0.1 }}
                                    className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"
                                >
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                                        {socialIcons[platform]}
                                    </div>
                                    <div className="flex-1 w-full">
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                                            {platform}
                                        </label>
                                        <input
                                            type="url"
                                            value={url}
                                            onChange={(e) => handleSocialChange(platform, e.target.value)}
                                            placeholder={`https://${platform}.com/yourprofile`}
                                            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm"
                                        />
                                    </div>
                                    {url && (
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 text-gray-400 hover:text-purple-600 transition-colors flex-shrink-0"
                                            title="Open link"
                                        >
                                            <FaGlobe />
                                        </a>
                                    )}
                                </motion.div>
                            ))}

                            {/* Live Social Media Preview */}
                            {Object.values(socialMedia).some(url => url) && (
                                <div className="pt-6 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <FaGlobe className="text-purple-600" />
                                        Live Social Icons Preview
                                    </h3>
                                    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg p-4 sm:p-6 flex items-center justify-center gap-3 sm:gap-4">
                                        {Object.entries(socialMedia).map(
                                            ([platform, url]) =>
                                                url && (
                                                    <a
                                                        key={platform}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-700 transition-colors"
                                                    >
                                                        {socialIcons[platform]}
                                                    </a>
                                                )
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ SAVE ALL BUTTON ═══ */}
                    <div className="sticky bottom-4 z-40">
                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={saveAllData}
                            disabled={saving || uploading}
                            className="w-full px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-2xl font-bold text-base sm:text-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 sm:gap-3 shadow-2xl shadow-blue-500/20"
                        >
                            {saving || uploading ? (
                                <>
                                    <FaSpinner className="animate-spin text-lg sm:text-xl" />
                                    {uploading ? 'Uploading Images...' : 'Saving...'}
                                </>
                            ) : (
                                <>
                                    <FaSave className="text-lg sm:text-xl" />
                                    Save All Changes
                                </>
                            )}
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* ─── Upload Overlay ─────────────────────────────── */}
            <AnimatePresence>
                {uploading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl text-center max-w-sm w-full mx-4"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-blue-600 rounded-full flex items-center justify-center"
                            >
                                <FaUpload className="text-blue-600 text-lg sm:text-xl" />
                            </motion.div>
                            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1">Uploading Image</h3>
                            <p className="text-xs sm:text-sm text-gray-500">
                                Please wait while we upload your image...
                            </p>
                            <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                    animate={{ x: ['-100%', '100%'] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                                    className="h-full w-1/3 text-blue-600 rounded-full"
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default HeroSectionManagement;