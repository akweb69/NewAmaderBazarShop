// AllBlogs.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiArrowRight, FiFileText } from 'react-icons/fi';
import axios from 'axios';

const AllBlogs = () => {
    const base_url = import.meta.env.VITE_BASE_URL;

    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    useEffect(() => {
        const fetchBlogs = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`${base_url}/blogs_management`);
                setBlogs(response.data || []);
            } catch (error) {
                console.error('Failed to fetch blogs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
    }, [base_url]);

    const categories = ['All', ...new Set(blogs.map(b => b.category).filter(Boolean))];

    const filteredBlogs = blogs.filter(blog => {
        const matchesSearch =
            blog.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            blog.author?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || blog.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const stripHtml = (html) => {
        const spaced = (html || '').replace(/<\/(p|h1|h2|h3|h4|h5|h6|li|div|br)>/gi, '</$1> ');
        const tmp = document.createElement('div');
        tmp.innerHTML = spaced;
        return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const featured = filteredBlogs[0];
    const rest = filteredBlogs.slice(1);

    return (
        <div className="min-h-screen bg-white">
            {/* Top bar */}
            <div className="border-b text-blue-600 border-gray-900">
                <div className="w-full p-4 py-4 flex items-center justify-between gap-4">
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                        The Blog
                    </h1>
                    <div className="relative w-40 sm:w-64">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search..."
                            className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-gray-400 transition-colors"
                        />
                    </div>
                </div>

                {/* Category strip */}
                {categories.length > 1 && (
                    <div className="w-full px-4 pb-4 flex items-center gap-1 overflow-x-auto no-scrollbar">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${activeCategory === cat
                                    ? 'bg-gray-900 text-white'
                                    : 'text-gray-500 hover:bg-gray-100'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="w-full py-4 px-2">
                {/* Loading */}
                {loading && (
                    <div className="space-y-0">
                        <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 mb-6 border-b border-gray-100">
                            <div className="h-64 bg-gray-100 rounded" />
                            <div className="space-y-3 py-2">
                                <div className="h-3 bg-gray-100 rounded w-20" />
                                <div className="h-7 bg-gray-100 rounded w-full" />
                                <div className="h-7 bg-gray-100 rounded w-4/5" />
                                <div className="h-4 bg-gray-100 rounded w-full" />
                            </div>
                        </div>
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="animate-pulse flex gap-4 py-4 border-b border-gray-100">
                                <div className="w-28 h-20 sm:w-40 sm:h-28 bg-gray-100 rounded flex-shrink-0" />
                                <div className="flex-1 space-y-2 py-1">
                                    <div className="h-3 bg-gray-100 rounded w-16" />
                                    <div className="h-4 bg-gray-100 rounded w-full" />
                                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty */}
                {!loading && filteredBlogs.length === 0 && (
                    <div className="text-center py-20">
                        <FiFileText className="mx-auto text-4xl text-gray-300 mb-3" />
                        <h3 className="text-base font-semibold text-gray-700 mb-1">No articles found</h3>
                        <p className="text-gray-400 text-sm">Try a different search or category</p>
                    </div>
                )}

                {/* Featured (first article) */}
                {!loading && featured && (
                    <Link
                        to={`/blogs/${featured._id || featured.id}`}
                        className="group grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pb-6 mb-6 border-b border-gray-200"
                    >
                        <div className="w-full h-56 md:h-72 rounded overflow-hidden bg-gray-100">
                            {featured.image ? (
                                <img
                                    src={featured.image}
                                    alt={featured.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <FiFileText size={36} />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col justify-center py-1">
                            {featured.category && (
                                <span className="text-xs font-bold uppercase tracking-wide text-red-600 mb-2">
                                    {featured.category}
                                </span>
                            )}
                            <h2 className="text-xl md:text-3xl font-extrabold text-gray-900 leading-tight group-hover:underline decoration-2 underline-offset-2 mb-2">
                                {featured.title}
                            </h2>
                            <p className="text-sm md:text-base text-gray-600 leading-snug line-clamp-3 mb-3">
                                {stripHtml(featured.description)}
                            </p>
                            <div className="text-xs text-gray-400">
                                {featured.author && <span>{featured.author}</span>}
                                {featured.author && featured.createdAt && <span className="mx-1.5">·</span>}
                                {featured.createdAt && <span>{formatDate(featured.createdAt)}</span>}
                            </div>
                        </div>
                    </Link>
                )}

                {/* Rest — list rows */}
                {!loading && rest.length > 0 && (
                    <div>
                        {rest.map((blog) => (
                            <Link
                                key={blog._id || blog.id}
                                to={`/blogs/${blog._id || blog.id}`}
                                className="group flex gap-4 py-4 border-b border-gray-100 hover:bg-gray-50/60 transition-colors -mx-2 px-2"
                            >
                                <div className="w-28 h-20 sm:w-44 sm:h-28 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                                    {blog.image ? (
                                        <img
                                            src={blog.image}
                                            alt={blog.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                            <FiFileText size={20} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    {blog.category && (
                                        <span className="text-[11px] font-bold uppercase tracking-wide text-red-600 mb-1">
                                            {blog.category}
                                        </span>
                                    )}
                                    <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug line-clamp-2 group-hover:underline decoration-1 underline-offset-2">
                                        {blog.title}
                                    </h3>
                                    <p className="hidden sm:block text-xs text-gray-500 line-clamp-1 mt-1">
                                        {stripHtml(blog.description)}
                                    </p>
                                    <div className="text-[11px] text-gray-400 mt-1.5">
                                        {blog.author && <span>{blog.author}</span>}
                                        {blog.author && blog.createdAt && <span className="mx-1">·</span>}
                                        {blog.createdAt && <span>{formatDate(blog.createdAt)}</span>}
                                    </div>
                                </div>
                                <FiArrowRight
                                    size={14}
                                    className="hidden sm:block self-center text-gray-300 group-hover:text-gray-900 group-hover:translate-x-1 transition-all flex-shrink-0"
                                />
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
};

export default AllBlogs;