import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../NewResellar/Context/MyContext';

const MyEMRProductRequest = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const { currentUser } = useAuth();

    const loadData = async () => {
        const email = currentUser?.email;
        if (!email) {
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const res = await axios.get(`${base_url}/emergancy-product`);
            if (res.data) {
                const myData = res.data.filter(d => d.user_email === email);
                setData(myData);
            }
        } catch (error) {
            console.error("Error loading EMR products:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser) {
            loadData();
        } else {
            setLoading(false);
        }
    }, [currentUser]);

    const handleViewDetails = (product) => {
        setSelectedProduct(product);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedProduct(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 font-sans antialiased">
            <div className="w-full ">

                {/* Header */}
                <div className="mb-8 border-b border-gray-200 pb-5">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        My EMR Product Requests
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Track, monitor, and manage your current emergency medicine or equipment requests.
                    </p>
                </div>

                {/* Content / Conditional Rendering */}
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : data.length === 0 ? (
                    <div className="text-center bg-white rounded-xl border border-gray-200 p-12 shadow-sm">
                        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900">No requests found</h3>
                        <p className="mt-1 text-sm text-gray-500">You haven't submitted any emergency product requests yet.</p>
                    </div>
                ) : (
                    <div>
                        {/* 1. Mobile View: Cards Layout (Visible only on Mobile screens) */}
                        <div className="grid grid-cols-1 gap-4 md:hidden">
                            {data.map((product) => {
                                const isDelivered = product.status?.toLowerCase() === 'delivered';
                                return (
                                    <div key={product._id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-4">
                                        <div className="flex items-center gap-4">
                                            <img
                                                src={product.product_image}
                                                alt={product.product_title}
                                                className="h-16 w-16 rounded-lg border border-gray-100 object-cover shadow-sm bg-gray-50 shrink-0"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-medium text-gray-900 truncate">
                                                    {product.product_title}
                                                </h3>
                                                <p className="text-sm font-semibold text-gray-900 mt-1">
                                                    ৳{product.my_price}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide
                                                ${isDelivered
                                                    ? 'bg-blue-500 text-blue-600 ring-1 ring-inset text-blue-600'
                                                    : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                                                }`}
                                            >
                                                <span className={`h-1.5 w-1.5 rounded-full ${isDelivered ? 'bg-blue-500' : 'bg-amber-500'}`} />
                                                {product.status}
                                            </span>

                                            <button
                                                onClick={() => handleViewDetails(product)}
                                                className="inline-flex items-center justify-center rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-all"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* 2. Desktop View: Table Layout (Hidden on Mobile, Visible from Medium screens and up) */}
                        <div className="hidden md:block overflow-hidden bg-white shadow-sm ring-1 ring-gray-200 rounded-xl">
                            <div className="overflow-x-auto w-full">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-sm text-gray-600">
                                    <thead className="bg-gray-50 font-semibold text-gray-700 uppercase tracking-wider text-xs">
                                        <tr>
                                            <th scope="col" className="px-6 py-4">Image</th>
                                            <th scope="col" className="px-6 py-4">Product Title</th>
                                            <th scope="col" className="px-6 py-4">Price</th>
                                            <th scope="col" className="px-6 py-4">Status</th>
                                            <th scope="col" className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {data.map((product) => {
                                            const isDelivered = product.status?.toLowerCase() === 'delivered';
                                            return (
                                                <tr key={product._id} className="hover:bg-gray-50/75 transition-colors">
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <img
                                                            src={product.product_image}
                                                            alt={product.product_title}
                                                            className="h-12 w-12 rounded-lg border border-gray-100 object-cover shadow-sm bg-gray-50"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">
                                                        {product.product_title}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-900">
                                                        ৳{product.my_price}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide
                                                            ${isDelivered
                                                                ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20'
                                                                : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                                                            }`}
                                                        >
                                                            <span className={`h-1.5 w-1.5 rounded-full ${isDelivered ? 'bg-blue-500' : 'bg-amber-500'}`} />
                                                            {product.status}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        <button
                                                            onClick={() => handleViewDetails(product)}
                                                            className="inline-flex items-center justify-center rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600"
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for Detailed Information */}
            {showModal && selectedProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-gray-900/60 backdrop-blur-sm transition-opacity"
                    onClick={handleCloseModal}
                >
                    <div
                        className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all w-full max-w-3xl max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                            <h3 className="text-lg font-bold text-gray-900 truncate pr-4">
                                {selectedProduct.product_title}
                            </h3>
                            <button
                                onClick={handleCloseModal}
                                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-500 transition-colors"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L12 12M12 12l7-7m-7 7l7 7M12 12l-7-7" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="overflow-y-auto p-6 space-y-6 flex-1">
                            <div className="flex justify-center bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <img
                                    src={selectedProduct.product_image}
                                    alt={selectedProduct.product_title}
                                    className="max-h-56 object-contain rounded-lg mix-blend-multiply"
                                />
                            </div>

                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Product Details</h4>
                                <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div className="sm:col-span-2 border-b border-gray-200/60 pb-2">
                                        <dt className="text-xs font-medium text-gray-400">Description</dt>
                                        <dd className="mt-0.5 text-gray-900 leading-relaxed">{selectedProduct.product_description || 'No description provided.'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium text-gray-400">Request ID</dt>
                                        <dd className="mt-0.5 font-mono text-xs text-gray-600 break-all">{selectedProduct._id}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium text-gray-400">Quantity</dt>
                                        <dd className="mt-0.5 text-gray-900 font-semibold">{selectedProduct.product_quantity} units</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium text-gray-400">Your Price</dt>
                                        <dd className="mt-0.5 text-base font-bold text-blue-600">৳{selectedProduct.my_price}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-medium text-gray-400">Account Owner</dt>
                                        <dd className="mt-0.5 text-gray-900 truncate">{selectedProduct.user_email}</dd>
                                    </div>
                                </dl>
                            </div>

                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Contact Information</h4>
                                <div className="grid grid-cols-1 gap-y-2 text-sm border border-gray-200 rounded-xl p-4">
                                    <div className="flex justify-between py-1 border-b border-gray-100 last:border-none">
                                        <span className="text-gray-500 font-medium">Name</span>
                                        <span className="text-gray-900 font-semibold">{selectedProduct.contact_info?.name || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-gray-100 last:border-none">
                                        <span className="text-gray-500 font-medium">Phone</span>
                                        <span className="text-gray-900 font-mono">{selectedProduct.contact_info?.phone || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-gray-100 last:border-none">
                                        <span className="text-gray-500 font-medium">WhatsApp</span>
                                        <span className="text-indigo-600 font-mono font-semibold">{selectedProduct.contact_info?.whatsapp || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between py-1 last:border-none">
                                        <span className="text-gray-500 font-medium">Email</span>
                                        <span className="text-gray-900 break-all">{selectedProduct.contact_info?.email || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="bg-gray-50 px-6 py-3.5 flex justify-end border-t border-gray-100">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                            >
                                Close View
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyEMRProductRequest;