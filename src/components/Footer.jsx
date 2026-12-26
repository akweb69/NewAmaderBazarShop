import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiMapPin, FiPhone, FiFacebook, FiGlobe } from 'react-icons/fi'
import { useEffect, useState } from 'react'
import axios from 'axios'

const footerLinks = {
  marketplace: [
    { name: 'All Products', path: '/category/products' },
    { name: 'COD Products', path: '/cod_products' },
    { name: 'Emergency Order', path: '/emr_products' },
    { name: 'Categories', path: '/category_form_bottom_nav' },
  ],
  account: [
    { name: 'Dashboard', path: '/user/dashboard' },
    { name: 'My Cart', path: '/user/dashboard/my_carts' },
    { name: 'Wishlist', path: '/wishlist' },
    { name: 'My Orders', path: '/user/dashboard/my_orders' },
  ],
  resources: [
    { name: 'Blogs & Guides', path: '/blogs' },
    { name: 'Referral Program', path: '/user/dashboard/reffer_system' },
    { name: 'Sign In', path: '/signin' },
    { name: 'Sign Up', path: '/signup' },
  ],
}

const getSocialIcon = (platform) => {
  switch (platform?.toLowerCase()) {
    case 'facebook': return <FiFacebook className="w-5 h-5" />;
    default: return <FiGlobe className="w-5 h-5" />;
  }
}

export default function Footer() {
  const base_url = import.meta.env.VITE_BASE_URL;
  const [loading, setLoading] = useState(true);
  const [footerTextData, setFooterTextData] = useState(null);
  const [contactData, setContactData] = useState(null);

  const fetchFooterData = async () => {
    try {
      const footerRes = await axios.get(`${base_url}/footer`);
      if (footerRes.data && footerRes.data[0]) {
        setFooterTextData(footerRes.data[0].footer);
      }

      const contactRes = await axios.get(`${base_url}/contact`);
      if (contactRes.data && contactRes.data[0]) {
        setContactData(contactRes.data[0].contact);
      }
    } catch (error) {
      console.error("Error fetching footer data:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFooterData();
  }, [])

  const email = contactData?.email || "hello@AmaderBazar.com";
  const phone = contactData?.phone || "+1 (234) 567-890";
  const address = contactData?.address || "San Francisco, CA";
  const socials = contactData?.socials || [];

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  }

  return (
    <footer className="relative bg-gradient-to-b from-[#07142b] via-[#050f21] to-[#020814] text-gray-300 font-sans overflow-hidden mt-10 md:mt-20">
      {/* Subtle background grid pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CjxyZWN0IHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] opacity-40 pointer-events-none"></div>

      {/* Ambient glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 md:pb-8">

        {/* Main Content Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10"
        >

          {/* Brand & Contact Section */}
          <motion.div variants={itemVariants} className="md:col-span-2 lg:col-span-2 space-y-6">
            <Link to="/" className="inline-block group">
              {footerTextData?.logo ? (
                <img className="h-10 w-auto object-contain brightness-110" src={footerTextData.logo} alt="Logo" />
              ) : (
                <span className="text-2xl font-extrabold tracking-tight text-white">
                  AMADER<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">BAZAR</span>
                </span>
              )}
            </Link>

            <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
              {footerTextData?.footerText || "AmaderBazarShop — your trusted e-commerce and reseller dropshipping platform."}
            </p>

            {/* Dynamic Contact Info */}
            <div className="space-y-4 pt-2">
              <a href={`mailto:${email}`} className="flex items-center gap-4 text-sm text-white/70 hover:text-white transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-400/50 transition-all duration-300 shadow-lg shadow-black/20">
                  <FiMail className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Email Us</span>
                  <span className="truncate font-medium">{email}</span>
                </div>
              </a>

              <a href={`tel:${phone}`} className="flex items-center gap-4 text-sm text-white/70 hover:text-white transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-400/50 transition-all duration-300 shadow-lg shadow-black/20">
                  <FiPhone className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Call Us</span>
                  <span className="truncate font-medium">{phone}</span>
                </div>
              </a>

              <div className="flex items-center gap-4 text-sm text-white/70 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg shadow-black/20">
                  <FiMapPin className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Location</span>
                  <span className="line-clamp-2 font-medium">{address}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Nav Links columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <motion.div key={category} variants={itemVariants} className="col-span-1">
              <h3 className="text-xs font-bold text-white uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                {category}
              </h3>
              <ul className="space-y-3.5">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="relative text-sm text-white/60 hover:text-white transition-colors duration-200 inline-block group/link"
                    >
                      <span className="absolute left-0 bottom-0 w-0 h-px bg-blue-400 group-hover/link:w-full transition-all duration-300"></span>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

        </motion.div>

        {/* Payment Gateway Wrapper */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="py-6 flex flex-col items-center"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-gray-300 font-semibold mb-3">Secure Payment Gateways</p>
          <div className="w-full mx-auto p-3 rounded-2xl bg-white/95 border border-white/20 flex items-center justify-center shadow-sm">
            <img className="w-full max-h-40 h-auto object-contain" src="https://i.ibb.co/FLvWxdXM/image-removebg-preview-10.png" alt="Supported Payments" />
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-300 tracking-wide text-center md:text-left">
            {footerTextData?.copyrightText || `© ${new Date().getFullYear()} AmaderBazarShop. All rights reserved.`}
          </p>

          {/* Dynamic Social Icons */}
          <div className="flex items-center gap-3">
            {socials.map((social, index) => (
              <motion.a
                key={index}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, y: -4 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-blue-400/50 hover:bg-blue-500/20 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300"
                aria-label={social.platform}
              >
                {getSocialIcon(social.platform)}
              </motion.a>
            ))}
          </div>
        </div>

      </div>
    </footer>
  )
}