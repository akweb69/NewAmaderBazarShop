// Blog.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCalendar, FiUser, FiTag, FiArrowLeft, FiShare2, FiFileText } from 'react-icons/fi';
import axios from 'axios';

const Blog = () => {
    const { id } = useParams();
    const base_url = import.meta.env.VITE_BASE_URL;

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        console.log("useEffect Running", id);

        const fetchBlog = async () => {

            setLoading(true);
            setNotFound(false);
            try {
                const response = await axios.get(`${base_url}/blogs_management/${id}`);
                if (response.data) {
                    setBlog(response.data);
                    console.log(response.data);
                    console.log(id);
                } else {
                    setNotFound(true);
                }
            } catch (error) {
                setNotFound(true);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchBlog();
        window.scrollTo(0, 0);
    }, [id, base_url]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            // clipboard not available, ignore silently
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white">
                <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 animate-pulse">
                    <div className="h-3 bg-gray-100 rounded w-20 mb-6" />
                    <div className="h-3 bg-gray-100 rounded w-24 mb-3" />
                    <div className="h-8 bg-gray-100 rounded w-full mb-2" />
                    <div className="h-8 bg-gray-100 rounded w-3/4 mb-4" />
                    <div className="h-3 bg-gray-100 rounded w-40 mb-6" />
                    <div className="w-full h-72 bg-gray-100 rounded mb-6" />
                    <div className="space-y-2.5">
                        <div className="h-3 bg-gray-100 rounded w-full" />
                        <div className="h-3 bg-gray-100 rounded w-full" />
                        <div className="h-3 bg-gray-100 rounded w-2/3" />
                    </div>
                </div>
            </div>
        );
    }

    if (notFound || !blog) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center px-4">
                <div className="text-center">
                    <FiFileText className="mx-auto text-4xl text-gray-300 mb-3" />
                    <h2 className="text-lg font-bold text-gray-800 mb-1">Article not found</h2>
                    <p className="text-gray-400 text-sm mb-5">This blog post may have been removed or doesn't exist.</p>
                    <Link
                        to="/blogs"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded hover:bg-gray-800 transition-colors"
                    >
                        <FiArrowLeft size={14} /> Back to Blogs
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <article className="w-11/12 mx-auto py-6 md:py-8">
                {/* Back link */}
                <Link
                    to="/blogs"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors mb-5"
                >
                    <FiArrowLeft size={13} /> BACK
                </Link>


                {/* Title */}
                <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight mb-3">
                    {blog.title}
                </h1>

                {/* Meta */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-gray-200">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        {blog.author && (
                            <span className="flex items-center gap-1">
                                <FiUser size={12} /> {blog.author}
                            </span>
                        )}
                        {blog.createdAt && (
                            <span className="flex items-center gap-1">
                                <FiCalendar size={12} /> {formatDate(blog.createdAt)}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleShare}
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 border border-gray-200 hover:border-gray-300 rounded px-2.5 py-1 transition-all"
                    >
                        <FiShare2 size={12} /> {copied ? 'Copied' : 'Share'}
                    </button>
                </div>

                {/* Cover Image */}
                {blog.image && (
                    <div className="w-full rounded overflow-hidden mb-6 bg-gray-100">
                        <img
                            src={blog.image}
                            alt={blog.title}
                            className="w-full max-h-[420px] object-cover"
                        />
                    </div>
                )}

                {/* Content */}
                <div
                    className="blog-content text-gray-800 text-[15px] md:text-base leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: blog.description }}
                />

                {/* Tags */}
                {blog.tags && (
                    <div className="flex flex-wrap gap-1.5 mt-8 pt-5 border-t border-gray-200">
                        {blog.tags.split(',').map((tag, idx) => (
                            <span
                                key={idx}
                                className="flex items-center gap-1 px-2.5 py-1 bg-gray-50 border border-gray-200 rounded text-[11px] text-gray-600"
                            >
                                <FiTag size={10} /> {tag.trim()}
                            </span>
                        ))}
                    </div>
                )}
            </article>

            <style>{`
                .blog-content h1 { font-size: 1.6rem; font-weight: 800; margin: 1.1em 0 0.4em; color: #111827; }
                .blog-content h2 { font-size: 1.4rem; font-weight: 700; margin: 1em 0 0.4em; color: #111827; }
                .blog-content h3 { font-size: 1.2rem; font-weight: 700; margin: 0.9em 0 0.4em; color: #111827; }
                .blog-content h4 { font-size: 1.05rem; font-weight: 600; margin: 0.8em 0 0.4em; color: #111827; }
                .blog-content p { margin: 0.75em 0; }
                .blog-content ul { list-style: disc; padding-left: 1.4em; margin: 0.75em 0; }
                .blog-content ol { list-style: decimal; padding-left: 1.4em; margin: 0.75em 0; }
                .blog-content blockquote {
                    border-left: 3px solid #111827;
                    padding-left: 1em;
                    margin: 1.1em 0;
                    color: #6b7280;
                    font-style: italic;
                }
                .blog-content a { color: #111827; text-decoration: underline; text-underline-offset: 2px; }
                .blog-content img { border-radius: 0.5rem; margin: 1.2em 0; max-width: 100%; }
            `}</style>
        </div>
    );
};

export default Blog;