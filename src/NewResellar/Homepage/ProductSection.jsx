import axios from 'axios';
import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';

const ProductSection = () => {
    const [pageNumber, setPageNumber] = useState(1);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const limit = 100;
    const baseUrl = import.meta.env.VITE_BASE_URL;

    const productFetch = async () => {
        if (loading || !hasMore) return;

        try {
            setLoading(true);

            const response = await axios.get(
                `${baseUrl}/product?page=${pageNumber}&limit=${limit}`
            );

            const products = response.data || [];

            console.log(
                `Products Page ${pageNumber} Response --->`,
                products
            );

            setAllProducts(prev => {
                const seen = new Set(prev.map(p => p._id));
                const uniqueNew = products.filter(p => !seen.has(p._id));
                return [...prev, ...uniqueNew];
            });

            // If returned products are less than limit,
            // assume there are no more products.
            if (products.length < limit) {
                setHasMore(false);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        productFetch();
    }, [pageNumber]);

    return (
        <div className="mx-2.5 sm:mx-4 mb-4 text-gray-950 bg-white shadow-sm border border-blue-100/50 rounded-2xl">
            <div className="p-3 sm:p-4">
                <div className="mb-4 sm:mb-6">
                    <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <span className="w-1.5 sm:w-2 h-4 sm:h-5 bg-blue-600 rounded-full inline-block"></span>
                        Latest Products
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1">Exploring our latest products</p>
                    {/* divider line */}
                    <div className="w-full h-px bg-slate-200 mt-3 sm:mt-4"></div>
                </div>



                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                    {allProducts?.map((prod) => (
                        <div key={prod._id}>
                            <ProductCard product={prod} />
                        </div>
                    ))}
                </div>

                {hasMore && (
                    <div className="flex justify-end">
                        <button
                            onClick={() => setPageNumber(prev => prev + 1)}
                            disabled={loading}
                            className="mt-6 rounded bg-gray-950 px-4 py-2 text-sm font-medium tracking-wide text-white transition-colors duration-300 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? 'Loading...' : 'Load More'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductSection;