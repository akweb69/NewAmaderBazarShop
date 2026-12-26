import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HiOutlineMenuAlt3, HiX, HiSearch, HiHome,
  HiShoppingBag, HiLightningBolt, HiCube,
  HiInformationCircle, HiMail,
} from 'react-icons/hi'
import {
  BsBag, BsBagFill, BsHeart, BsHeartFill,
  BsPerson, BsPersonFill, BsCamera,
} from 'react-icons/bs'
import { RiFireFill } from 'react-icons/ri'
import { MdOutlineLocalShipping } from 'react-icons/md'
import { IoBookSharp } from "react-icons/io5";
import toast from 'react-hot-toast' // <-- needed for changeLanguage() toast calls below (was missing import in source)

// import logo from "../assets/logo/image-removebg-preview (6).png"
import useNavbarData from '../NewResellar/Hooks/useNavbarData'
import { useAuth } from '../NewResellar/Context/MyContext'
import useWishlist from '../NewResellar/Hooks/useWishlist'
import useCarts from '../NewResellar/Hooks/useCarts'

const navLinks = [
  { name: 'Home', path: '/', Icon: HiHome },
  { name: 'COD Products', path: '/cod_products', Icon: MdOutlineLocalShipping },
  { name: 'Emergency', path: '/emr_products', Icon: HiLightningBolt },
  { name: 'Blogs', path: '/blogs', Icon: IoBookSharp },
  // { name: 'About', path: '/about', Icon: HiInformationCircle },
  // { name: 'Contact', path: '/contact', Icon: HiMail },
]

// ── Animated fire dot ─────────────────────────────────────────────────────────
const FireDot = () => (
  <motion.span
    className="inline-flex text-blue-600 "
    animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
    transition={{ duration: 1.4, repeat: Infinity }}
  >
    <RiFireFill size={9} />
  </motion.span>
)

// ── Glow Icon Button ──────────────────────────────────────────────────────────
const GlowBtn = ({ IconOutline, IconFilled, to, onClick, label, badge, active }) => {
  const [hovered, setHovered] = useState(false)
  const Icon = hovered || active ? IconFilled : IconOutline
  const inner = (
    <motion.span
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      className="relative w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer
        bg-gray-100 border border-blue-500/20 text-gray-700
        hover:bg-blue-50 hover:border-blue-500/50 hover:text-blue-600
        transition-colors duration-200"
      aria-label={label}
    >
      {/* Glow behind */}
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            className="absolute inset-0 rounded-2xl bg-blue-500/10 blur-sm"
          />
        )}
      </AnimatePresence>
      <Icon size={19} className="relative z-10" />
      {badge > 0 && (
        <motion.span
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] rounded-full
            bg-gradient-to-br from-blue-500 to-teal-600
            text-white text-[9px] font-black flex items-center justify-center
            shadow-lg shadow-blue-500/30 border border-white z-20"
        >
          {badge > 9 ? '9+' : badge}
        </motion.span>
      )}
    </motion.span>
  )
  if (to) return <Link to={to}>{inner}</Link>
  return <button onClick={onClick}>{inner}</button>
}

// ── Search Bar ────────────────────────────────────────────────────────────────
const SearchBar = ({ query, setQuery, onSubmit, onCamera, fileRef, isImgSearching, className = '' }) => (
  <form onSubmit={onSubmit}
    className={`flex items-center bg-gray-50 border border-blue-500/25 rounded-2xl
      backdrop-blur-sm overflow-hidden p-1
      focus-within:border-blue-500/60 focus-within:bg-white
      focus-within:shadow-lg focus-within:shadow-blue-500/10
      transition-all duration-300 ${className}`}
  >
    <HiSearch size={17} className="ml-3 text-blue-600/60 flex-shrink-0" />
    <input
      type="text"
      value={query}
      onChange={e => setQuery(e.target.value)}
      placeholder="Search Product…"
      className="flex-1 px-2 py-1.5 bg-transparent text-gray-800 text-sm
        placeholder-gray-400 outline-none min-w-0"
    />
    {query && (
      <motion.button type="button" initial={{ scale: 0 }} animate={{ scale: 1 }}
        onClick={() => setQuery('')}
        className="mr-1 w-5 h-5 rounded-full bg-gray-200 text-gray-500 hover:text-gray-700 flex items-center justify-center transition-colors">
        <HiX size={11} />
      </motion.button>
    )}
    {/* Divider */}
    <span className="w-px h-5 bg-blue-500/20 flex-shrink-0 mx-1" />
    {/* Camera */}
    <motion.button
      type="button"
      disabled={isImgSearching}
      onClick={() => fileRef.current?.click()}
      whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
      className="w-8 h-8 mr-1 rounded-xl bg-blue-500/10 border border-blue-500/20
        text-blue-600 hover:bg-blue-500/20 hover:text-blue-700
        flex items-center justify-center transition-all duration-200 flex-shrink-0
        disabled:opacity-50 disabled:cursor-not-allowed"
      aria-label="Image search"
    >
      {isImgSearching ? (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          className="w-3.5 h-3.5 border-2 border-blue-600/30 border-t-blue-600 rounded-full"
        />
      ) : (
        <BsCamera size={14} />
      )}
    </motion.button>
    <input
      ref={fileRef}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={onCamera}
    />

    {/* Search Submit Button */}
    <motion.button
      type="submit"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="px-3 sm:px-4 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 
        text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-500/10 
        hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex-shrink-0"
    >
      Search
    </motion.button>
  </form>
)

// ── Main Navbar ───────────────────────────────────────────────────────────────
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [query, setQuery] = useState('')
  const [isImgSearching, setIsImgSearching] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const { logo, logoLoading } = useNavbarData()
  const { currentUserLoading, currentUser } = useAuth();
  const { wishlist, isLoading: loadingWishlist } = useWishlist(currentUser?.email);
  const { carts, cartsLoading, } = useCarts();

  // for img search img upload korbe and navigate korbe "/search_by_img/${img_url}" ---->
  const imgbb_api_key = import.meta.env.VITE_IMGBB_API_KEY

  const handleImgSearch = async (e) => {
    const file = e.target.files?.[0]
    // reset input so selecting the same file again still fires onChange
    if (fileRef.current) fileRef.current.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }

    setIsImgSearching(true)
    const toastId = toast.loading('Uploading image…')

    try {
      const formData = new FormData()
      formData.append('image', file)

      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${imgbb_api_key}`,
        { method: 'POST', body: formData }
      )
      const data = await res.json()

      if (!data?.success || !data?.data?.url) {
        throw new Error('Image upload failed')
      }

      const img_url = data.data.url

      toast.success('Image uploaded, searching…', { id: toastId })
      setIsOpen(false)

      // Navigate to the path-based route, with the img_url safely encoded
      navigate(`/search_by_img/${encodeURIComponent(img_url)}`)
    } catch (err) {
      console.error('Image search error:', err)
      toast.error('Image search failed. Please try again.', { id: toastId })
    } finally {
      setIsImgSearching(false)
    }
  }

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setIsOpen(false) }, [location])

  const handleSearch = e => {
    e.preventDefault()
    if (query.trim()) {
      navigate('/search_by_text', { state: { searchText: query.trim() } })
    }
  }
  const languageOptions = [
    { value: "en", label: "English" },
    { value: "bn", label: "বাংলা" },
    { value: "hi", label: "हिन्दी" },
    { value: "ur", label: "اردو" },
    { value: "ar", label: "العربية" },
    { value: "pa", label: "ਪੰਜਾਬੀ" },
    { value: "ta", label: "தமிழ்" },
    { value: "te", label: "తెలుగు" },
    { value: "gu", label: "ગુજરાતી" },
    { value: "mr", label: "मराठी" },
    { value: "zh-CN", label: "中文(简体)" },
    { value: "zh-TW", label: "中文(繁體)" },
    { value: "ja", label: "日本語" },
    { value: "ko", label: "한국어" },
    { value: "fr", label: "Français" },
    { value: "de", label: "Deutsch" },
    { value: "es", label: "Español" },
    { value: "pt", label: "Português" },
    { value: "ru", label: "Русский" },
    { value: "tr", label: "Türkçe" },
    { value: "id", label: "Bahasa Indonesia" },
    { value: "ms", label: "Bahasa Melayu" },
    { value: "vi", label: "Tiếng Việt" },
    { value: "th", label: "ไทย" },
    { value: "fa", label: "فارسی" },
    { value: "ne", label: "नेपाली" },
    { value: "it", label: "Italiano" },
    { value: "nl", label: "Nederlands" },
    { value: "pl", label: "Polski" },
    { value: "sv", label: "Svenska" },
    { value: "da", label: "Dansk" },
    { value: "fi", label: "Suomi" },
    { value: "no", label: "Norsk" },
    { value: "el", label: "Ελληνικά" },
    { value: "he", label: "עברית" },
    { value: "uk", label: "Українська" },
    { value: "ro", label: "Română" },
    { value: "hu", label: "Magyar" },
    { value: "cs", label: "Čeština" },
    { value: "sk", label: "Slovenčina" },
    { value: "bg", label: "Български" },
    { value: "hr", label: "Hrvatski" },
    { value: "sr", label: "Српски" },
    { value: "sl", label: "Slovenščina" },
    { value: "lt", label: "Lietuvių" },
    { value: "lv", label: "Latviešu" },
    { value: "et", label: "Eesti" },
    { value: "sw", label: "Kiswahili" },
    { value: "fil", label: "Filipino" },
    { value: "am", label: "አማርኛ" },
  ];

  const changeLanguage = (lang) => {
    const tryChange = (attempt = 0) => {
      const select = document.querySelector(".goog-te-combo");
      if (select) {
        select.value = lang;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        select.dispatchEvent(new Event("input", { bubbles: true }));
        if ("createEvent" in document) {
          const evt = document.createEvent("HTMLEvents");
          evt.initEvent("change", false, true);
          select.dispatchEvent(evt);
        }
        toast.success(`ভাষা: ${lang === "bn" ? "বাংলা" : lang === "en" ? "English" : lang}`);
      } else if (attempt < 12) {
        setTimeout(() => tryChange(attempt + 1), 300);
      } else {
        toast.error("Google Translate লোড হয়নি।");
      }
    };
    tryChange();
  };

  return (
    <>
      {/* ── Navbar ── */}
      <motion.nav
        className={` z-50 transition-all duration-300 
          ${scrolled
            ? 'bg-white/95 backdrop-blur-2xl '
            : 'bg-white'
          }`}
      >


        <div className="w-full px-3 sm:px-5 lg:px-8">
          <div className="flex items-center justify-between gap-2 md:gap-5 h-[58px] lg:h-[72px]">

            {/* ══ LEFT: Logo ══ */}
            <Link to="/" className="flex-shrink-0">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className="relative">
                {/* Glow behind logo */}
                <div className="absolute inset-0 blur-xl bg-blue-500/10 rounded-full scale-150 pointer-events-none" />
                <img
                  src={logo[0]?.logo?.logo}
                  alt="AmaderBazarShop"
                  className="relative w-[110px] sm:w-[130px] md:w-[150px] h-auto object-contain drop-shadow-[0_0_12px_rgba(249,115,22,0.15)]"
                />
              </motion.div>
            </Link>

            {/* ══ CENTER: Search (desktop) ══ */}
            <SearchBar
              query={query} setQuery={setQuery}
              onSubmit={handleSearch} onCamera={handleImgSearch} fileRef={fileRef}
              isImgSearching={isImgSearching}
              className="hidden md:flex flex-1 max-w-[500px] xl:max-w-[560px]"
            />

            {/* ══ RIGHT: Icons (desktop) ══ */}
            <div className="hidden md:flex items-center gap-1.5  flex-shrink-0">
              <GlowBtn IconOutline={BsBag} IconFilled={BsBagFill} to="/user/dashboard/my_carts" label="Cart" badge={cartsLoading ? 0 : carts?.length} />
              <GlowBtn IconOutline={BsHeart} IconFilled={BsHeartFill} to="/wishlist" label="Wishlist" badge={loadingWishlist ? 0 : wishlist?.length} />
              <GlowBtn IconOutline={BsPerson} IconFilled={BsPersonFill} to="/user/dashboard" label="Account" />

              {/* CTA */}
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="">
                <Link to="/cod_products"
                  className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl
                    bg-gradient-to-r from-blue-500 to-blue-600
                    text-white text-[13px] font-bold tracking-wide
                    shadow-md shadow-blue-500/20 hover:shadow-blue-500/40
                    border border-blue-500/20 transition-all duration-200 overflow-hidden group">
                  <span className="relative z-10">COD</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="">
                <Link to="/emr_products"
                  className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl
                    bg-gradient-to-r from-blue-500 to-blue-600
                    text-white text-[13px] font-bold tracking-wide
                    shadow-md shadow-blue-500/20 hover:shadow-blue-500/40
                    border border-blue-500/20 transition-all duration-200 overflow-hidden group">
                  <span className="relative z-10">Emergency</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="">
                <Link to="/blogs"
                  className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl
                    bg-gradient-to-r from-blue-500 to-blue-600
                    text-white text-[13px] font-bold tracking-wide
                    shadow-md shadow-blue-500/20 hover:shadow-blue-500/40
                    border border-blue-500/20 transition-all duration-200 overflow-hidden group">
                  <span className="relative z-10">Blogs</span>
                </Link>
              </motion.div>

              <div className="relative">
                <select
                  defaultValue="en"
                  onChange={(e) => changeLanguage(e.target.value)}
                  className="text-xs py-2.5 pl-3 pr-7 border-2 border-blue-500/30 focus:border-blue-500 outline-none transition-all rounded-xl text-gray-600 bg-white cursor-pointer appearance-none"
                  style={{ minWidth: 90 }}
                >
                  {languageOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
                </div>
              </div>
            </div>

            {/* ══ MOBILE: Cart + Hamburger ══ */}
            <div className="flex items-center gap-1.5 md:hidden flex-shrink-0">
              <GlowBtn IconOutline={BsBag} IconFilled={BsBagFill} to="/user/dashboard/my_carts" label="Cart" badge={cartsLoading ? 0 : carts?.length} />
              <motion.button
                onClick={() => setIsOpen(!isOpen)}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 rounded-2xl bg-gray-100 border border-blue-500/20
                  text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-500/50
                  flex items-center justify-center transition-all duration-200"
                aria-label="Menu"
              >
                <AnimatePresence mode="wait">
                  {isOpen
                    ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}><HiX size={20} /></motion.span>
                    : <motion.span key="hm" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.18 }}><HiOutlineMenuAlt3 size={20} /></motion.span>
                  }
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </div>

        {/* ══ MOBILE PERSISTENT SEARCH BAR ══ */}
        <div className="md:hidden px-3 pb-2.5">
          <SearchBar
            query={query} setQuery={setQuery}
            onSubmit={handleSearch} onCamera={handleImgSearch} fileRef={fileRef}
            isImgSearching={isImgSearching}
            className="flex w-full min-w-0"
          />
        </div>

        {/* ══ MOBILE MENU ══ */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden border-t border-blue-500/10 bg-white backdrop-blur-2xl overflow-hidden w-full"
            >
              <div className="px-3 py-3.5 space-y-3 w-full max-w-full overflow-hidden">

                {/* Nav links */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {navLinks.map(({ name, path, Icon }, i) => {
                    const isActive = location.pathname === path
                    return (
                      <motion.div key={path}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}>
                        <Link to={path}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200
                            ${isActive
                              ? 'bg-blue-50 text-blue-600 border border-blue-500/25'
                              : 'text-gray-600 bg-gray-50 border border-gray-100 hover:bg-gray-100 hover:text-gray-800'
                            }`}>
                          <Icon size={15} className="flex-shrink-0" />
                          <span className="truncate">{name}</span>
                          {path === '/emr_products' && <FireDot />}
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Mobile icons + CTA */}
                <div className="flex items-center justify-between gap-2 pt-1 pb-1 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <GlowBtn IconOutline={BsHeart} IconFilled={BsHeartFill} to="/wishlist" label="Wishlist" badge={loadingWishlist ? 0 : wishlist?.length} />
                    <GlowBtn IconOutline={BsPerson} IconFilled={BsPersonFill} to="/user/dashboard" label="Account" />
                    <select
                      defaultValue="en"
                      onChange={(e) => changeLanguage(e.target.value)}
                      className="text-xs py-2 pl-2.5 pr-6 border border-blue-100 rounded-xl text-gray-600 bg-gray-50 outline-none appearance-none"
                    >
                      {languageOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <Link to="/cod_products"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl
                      bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold
                      shadow-md shadow-blue-500/20 border border-blue-500/20 transition-all hover:shadow-blue-500/40">
                    <HiShoppingBag size={14} />
                    Shop Now
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  )
}