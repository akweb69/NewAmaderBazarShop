import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiBox, FiDollarSign, FiImage, FiSend, FiFileText, FiUser, FiPhone, FiMail } from 'react-icons/fi';
import { FaWhatsapp, FaInfoCircle } from 'react-icons/fa';
import { useAuth } from '../NewResellar/Context/MyContext';

const EmergencyProductRequest = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const imgbb_api_key = import.meta.env.VITE_IMGBB_API_KEY;
    const { currentUserLoading, currentUser } = useAuth();
    const email = currentUser?.email || "";

    const initialData = {
        product_title: "",
        product_description: "",
        product_quantity: 0,
        product_image: "",
        my_price: 0,
        contact_info: {
            name: "",
            phone: "",
            whatsapp: "",
            email: "",
        },
        user_email: email,
        status: "Pending",
    };

    const [mainData, setMainData] = useState(initialData);

    React.useEffect(() => {
        if (currentUser?.email) {
            setMainData(prev => ({ ...prev, user_email: currentUser.email }));
        }
    }, [currentUser?.email]);
    const [imagePreview, setImagePreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // New states for managing image upload loading and progress
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setMainData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setMainData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB.');
            return;
        }

        // Clean up previous preview URL to prevent memory leaks
        const newPreviewUrl = URL.createObjectURL(file);
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImagePreview(newPreviewUrl);
        setIsUploadingImage(true);
        setUploadProgress(0);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await axios.post(
                `https://api.imgbb.com/1/upload?key=${imgbb_api_key}`,
                formData,
                {
                    // Track upload progress
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = progressEvent.total
                            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
                            : 0;
                        setUploadProgress(percentCompleted);
                    }
                }
            );

            if (res.data.success) {
                setMainData(prev => ({ ...prev, product_image: res.data.data.url }));
                toast.success('Image uploaded successfully!');
            } else {
                toast.error('Image upload failed.');
                URL.revokeObjectURL(newPreviewUrl);
                setImagePreview(null);
            }
        } catch (error) {
            toast.error('Error uploading image.');
            URL.revokeObjectURL(newPreviewUrl);
            setImagePreview(null);
            console.error(error);
        } finally {
            setIsUploadingImage(false);
            setUploadProgress(0);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!mainData.product_title || !mainData.contact_info.name || !mainData.contact_info.phone) {
            return toast.error('Please fill up all required fields!');
        }
        if (!mainData.product_image) {
            return toast.error('Please upload a product image!');
        }
        if (isUploadingImage) {
            return toast.error('Please wait for the image to finish uploading!');
        }

        setIsSubmitting(true);
        const loadingToast = toast.loading('Submitting your request...');

        try {
            // Adjust the API endpoint according to your backend
            const response = await axios.post(`${base_url}/emergancy-product`, mainData);

            toast.dismiss(loadingToast);
            toast.success('Request submitted successfully!');

            // Clean up preview URL on successful submission
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
            setMainData(initialData);
            setImagePreview(null);
        } catch (error) {
            toast.dismiss(loadingToast);
            const errMsg = error.response?.data?.message || 'Failed to submit request.';
            toast.error(errMsg);
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className='w-full min-h-screen bg-gray-50 p-4 md:p-8 text-gray-900'>
            {/* Header Section */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-6 w-full">
                <div className="flex items-center gap-4">
                    <div className="p-3 text-blue-600 text-blue-600 rounded-xl hidden sm:block">
                        <FiBox size={28} />
                    </div>
                    <div>
                        <h1 className='text-2xl md:text-3xl font-bold text-gray-800'>Emergency Product Request</h1>
                        <p className='text-gray-500 mt-1 text-sm md:text-base'>Can't find what you need? Let us know, and we'll source it for you ASAP.</p>
                    </div>
                </div>
            </div>

            {/* Form Section */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-gray-100 w-full">
                <div className="text-center mb-8">
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800">
                        Tell us what you need
                    </h2>
                    <p className="text-gray-500 text-sm mt-2">Fill in the details below and our team will get back to you shortly.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Two Column Grid: Left (3 cols) for Product, Right (2 cols) for Contact */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

                        {/* Left Column: Product Info */}
                        <div className="md:col-span-3 space-y-6">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                                    <FiBox />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-800">Product Details</h3>
                            </div>

                            {/* Product Title */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Title <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FiBox />
                                    </div>
                                    <input
                                        type="text"
                                        name="product_title"
                                        value={mainData.product_title}
                                        onChange={handleInputChange}
                                        placeholder="e.g. iPhone 14 Pro Max"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Product Description */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Description</label>
                                <div className="relative">
                                    <div className="absolute top-3.5 left-0 flex items-start pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FiFileText />
                                    </div>
                                    <textarea
                                        name="product_description"
                                        value={mainData.product_description}
                                        onChange={handleInputChange}
                                        placeholder="Describe the product specifications, color, size, etc."
                                        rows="4"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400 resize-none"
                                    />
                                </div>
                            </div>

                            {/* Quantity & Price */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="relative group">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                            <FiBox />
                                        </div>
                                        <input
                                            type="number"
                                            name="product_quantity"
                                            value={mainData.product_quantity}
                                            onChange={handleInputChange}
                                            min="1"
                                            placeholder="0"
                                            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        />
                                    </div>
                                </div>

                                <div className="relative group">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Expected Price (৳)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 font-bold text-sm">
                                            ৳
                                        </div>
                                        <input
                                            type="number"
                                            name="my_price"
                                            value={mainData.my_price}
                                            onChange={handleInputChange}
                                            min="0"
                                            placeholder="0.00"
                                            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Image Upload (Modern Dropzone with Progress) */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Image <span className="text-red-500">*</span></label>
                                <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl transition-all duration-300 group relative overflow-hidden ${isUploadingImage
                                    ? 'text-blue-600 text-blue-600 cursor-not-allowed'
                                    : 'border-gray-300 cursor-pointer hover:from-blue-600 hover:to-blue-700'
                                    }`}>
                                    {imagePreview ? (
                                        <>
                                            <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover rounded-2xl opacity-80 group-hover:opacity-100 transition-opacity" />

                                            {isUploadingImage ? (
                                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white rounded-2xl z-10 p-4 backdrop-blur-sm">
                                                    <div className="w-full max-w-[200px] bg-white/20 rounded-full h-2.5 mb-2 overflow-hidden">
                                                        <div
                                                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                                                            style={{ width: `${uploadProgress}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-medium">Uploading... {uploadProgress}%</span>
                                                </div>
                                            ) : (
                                                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                                                    <FiImage size={32} className="mb-2" />
                                                    <span className="font-medium text-sm">Change Image</span>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-gray-400 group-hover:text-blue-600 transition-colors p-4 w-full">
                                            {isUploadingImage ? (
                                                <>
                                                    <div className="w-full max-w-[200px] bg-gray-200 rounded-full h-2.5 mb-2 overflow-hidden">
                                                        <div
                                                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                                                            style={{ width: `${uploadProgress}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-600">Uploading... {uploadProgress}%</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FiImage size={40} className="mb-3" />
                                                    <span className="text-sm font-medium">Click to upload product image</span>
                                                    <span className="text-xs mt-1 text-gray-400">PNG, JPG up to 5MB</span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        disabled={isUploadingImage || isSubmitting}
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Right Column: Contact Info */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                <div className="p-2 text-blue-600 text-blue-600 rounded-lg">
                                    <FiUser />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-800">Contact Information</h3>
                            </div>

                            {/* Name */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Your Name <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FiUser />
                                    </div>
                                    <input
                                        type="text"
                                        name="contact_info.name"
                                        value={mainData.contact_info.name}
                                        onChange={handleInputChange}
                                        placeholder="Full name"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FiPhone />
                                    </div>
                                    <input
                                        type="tel"
                                        name="contact_info.phone"
                                        value={mainData.contact_info.phone}
                                        onChange={handleInputChange}
                                        placeholder="01XXXXXXXXX"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        required
                                    />
                                </div>
                            </div>

                            {/* WhatsApp */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">WhatsApp Number</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FaWhatsapp className="text-lg" />
                                    </div>
                                    <input
                                        type="tel"
                                        name="contact_info.whatsapp"
                                        value={mainData.contact_info.whatsapp}
                                        onChange={handleInputChange}
                                        placeholder="01XXXXXXXXX"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="relative group">
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-400 group-focus-within:border-blue-500 transition-colors">
                                        <FiMail />
                                    </div>
                                    <input
                                        type="email"
                                        name="contact_info.email"
                                        value={mainData.contact_info.email}
                                        onChange={handleInputChange}
                                        placeholder="example@email.com"
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:border-blue-500 focus:border-blue-500 focus:bg-white outline-none transition-all duration-200 text-gray-800 placeholder-gray-400"
                                    />
                                </div>
                            </div>

                            {/* Info Box */}
                            <div className="p-4 text-blue-600 rounded-xl border border-blue-500/25 text-sm text-blue-600 flex gap-3 mt-6">
                                <FaInfoCircle className="text-lg mt-0.5 shrink-0" />
                                <p>Your information is secure and will only be used to contact you regarding this request.</p>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-10 pt-6 border-t border-gray-100 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting || isUploadingImage}
                            className="w-full md:w-auto px-10 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 hover:from-blue-700 hover:to-blue-800 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Submitting...</span>
                                </>
                            ) : (
                                <>
                                    <FiSend />
                                    <span>Submit Request</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmergencyProductRequest;