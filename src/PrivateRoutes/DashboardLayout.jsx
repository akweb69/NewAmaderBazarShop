import React, { useEffect, useState } from 'react';
import { FaBorderAll, FaCartArrowDown, FaBars, FaTimes, FaSignOutAlt, FaMoneyCheck, FaMoneyBillWaveAlt, FaChevronRight, FaPhoenixSquadron } from 'react-icons/fa';
import { MdDashboard, MdEmergency } from 'react-icons/md';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../NewResellar/Context/MyContext';
import { getAuth, signOut } from 'firebase/auth';
import app from '../NewResellar/Auth/Firebase';
import { HiHome } from 'react-icons/hi';
import { IoSettings as IoSettingsIcon } from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';
import useGetUserData from '../NewResellar/Hooks/useGetUserData';

const DashboardLayout = () => {
    // State to manage sidebar visibility on mobile
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { currentUser, currentUserLoading } = useAuth();
    const { userData, userDataLoading, } = useGetUserData()
    const navigate = useNavigate();
    const auth = getAuth(app);

    const asideBarItems = [
        { label: "Home", icon: <HiHome />, link: "/" },
        { label: "Dashboard", icon: <MdDashboard />, link: "/user/dashboard" },
        { label: "My Cart", icon: <FaCartArrowDown />, link: "/user/dashboard/my_carts" },
        { label: "My Orders", icon: <FaBorderAll />, link: "/user/dashboard/my_orders" },
        { label: "My COD Orders", icon: <FaBorderAll />, link: "/user/dashboard/my_cod_orders" },
        { label: "My EMR Product Request", icon: <MdEmergency />, link: "/user/dashboard/my_emr_requests" },

    ];
    const reselerAsideBarItems = [
        { label: "Home", icon: <HiHome />, link: "/" },
        { label: "Dashboard", icon: <MdDashboard />, link: "/user/dashboard" },
        { label: "My Cart", icon: <FaCartArrowDown />, link: "/user/dashboard/my_carts" },
        { label: "My Orders", icon: <FaBorderAll />, link: "/user/dashboard/my_orders" },
        { label: "My COD Orders", icon: <FaBorderAll />, link: "/user/dashboard/my_cod_orders" },
        { label: "My EMR Product Request", icon: <MdEmergency />, link: "/user/dashboard/my_emr_requests" },


        // for reseler account only 
        { label: "Reffer System", icon: <FaMoneyCheck />, link: "/user/dashboard/reffer_system" },
        { label: "Reffer Income Withdraw", icon: <FaMoneyCheck />, link: "/user/dashboard/reffer_income/withdraw" },
        { label: "Make Withdraw", icon: <FaMoneyBillWaveAlt />, link: "/user/dashboard/make_withdraw" },
        { label: "Manage Web Data", icon: <FaPhoenixSquadron />, link: "/user/dashboard/manage_hero_section" },
        { label: "Manage  Contact", icon: <FaPhoenixSquadron />, link: "/user/dashboard/manage_contact_section" },
        { label: "Manage Products", icon: <FaPhoenixSquadron />, link: "/user/dashboard/manage_sub_products" },


    ];




    // logout function----->
    const handleLogout = async () => {
        const res = await signOut(auth)
        navigate('/signin');
    }

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);


    if (currentUserLoading || userDataLoading) {
        return <div>Loading...</div>
    }

    return (
        <div className='w-full min-h-screen overflow-x-hidden bg-gray-50 text-gray-900'>

            {/* --- Mobile Header (Hidden on Desktop) --- */}
            <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
                        <MdDashboard className="text-white text-lg" />
                    </div>
                    <h1 className="text-lg font-bold text-gray-800">Dashboard</h1>
                </div>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleSidebar}
                    className="text-gray-600 focus:outline-none text-2xl p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Toggle sidebar"
                >
                    {isSidebarOpen ? <FaTimes /> : <FaBars />}
                </motion.button>
            </header>

            <div className="flex w-full">

                {/* --- Backdrop for Mobile (Hidden on Desktop) --- */}
                <AnimatePresence>
                    {isSidebarOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden"
                            onClick={closeSidebar}
                        ></motion.div>
                    )}
                </AnimatePresence>

                {/* --- Aside Bar --- */}
                <aside className={`
                    bg-white p-4 w-[240px] h-screen overflow-y-auto hide-scrollbar fixed top-0 left-0 border-r border-gray-100 flex flex-col justify-between z-40
                    transform transition-transform duration-300 ease-in-out shadow-xl shadow-gray-100/50
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                    md:translate-x-0
                `}>
                    <div>
                        {/* Close button for mobile view */}
                        <div className="md:hidden flex justify-end mb-2">
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={closeSidebar}
                                className="text-gray-500 text-xl p-1 rounded-lg hover:bg-gray-100"
                                aria-label="Close sidebar"
                            >
                                <FaTimes />
                            </motion.button>
                        </div>

                        {/* Application Logo / Title */}
                        <div className="hidden md:flex items-center gap-3 px-2 pb-5 mb-4 border-b border-gray-100">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                                <MdDashboard className="text-white text-xl" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-gray-800 leading-tight">My Dashboard</h1>
                                <p className="text-[11px] text-gray-400 font-medium">Manage your account</p>
                            </div>
                        </div>

                        {
                            userData?.user?.accountType !== "user" && (
                                <nav className="space-y-1">
                                    {reselerAsideBarItems.map((item, index) => (
                                        <NavLink
                                            key={index}
                                            to={item.link}
                                            onClick={closeSidebar}
                                            end={item.link === "/user/dashboard"}
                                            className={({ isActive }) => `
                                        group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
                                        ${isActive
                                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20'
                                                    : 'text-gray-600 hover:from-blue-600 hover:to-blue-700'}
                                    `}
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <span className={`text-lg transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'bg-blue-600'}`}>
                                                        {item.icon}
                                                    </span>
                                                    <span className="flex-1 text-sm">{item.label}</span>
                                                    <FaChevronRight className={`text-[10px] transition-all duration-200 ${isActive ? 'opacity-100 text-white' : 'opacity-0 group-hover:opacity-50 -translate-x-1 group-hover:translate-x-0'}`} />
                                                </>
                                            )}
                                        </NavLink>
                                    ))}
                                </nav>
                            )
                        }


                        {
                            userData?.user?.accountType === "user" && (
                                <nav className="space-y-1">
                                    {asideBarItems.map((item, index) => (
                                        <NavLink
                                            key={index}
                                            to={item.link}
                                            onClick={closeSidebar}
                                            end={item.link === "/user/dashboard"}
                                            className={({ isActive }) => `
                                        group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
                                        ${isActive
                                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20'
                                                    : 'text-gray-600 hover:from-blue-600 hover:to-blue-700'}
                                    `}
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <span className={`text-lg transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'bg-blue-600'}`}>
                                                        {item.icon}
                                                    </span>
                                                    <span className="flex-1 text-sm">{item.label}</span>
                                                    <FaChevronRight className={`text-[10px] transition-all duration-200 ${isActive ? 'opacity-100 text-white' : 'opacity-0 group-hover:opacity-50 -translate-x-1 group-hover:translate-x-0'}`} />
                                                </>
                                            )}
                                        </NavLink>
                                    ))}
                                </nav>
                            )
                        }
                        {/* Navigation Links */}

                    </div>

                    {/* Profile Area inside Sidebar */}
                    <div className="border-t border-gray-100 pt-4 px-1 mt-auto">
                        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-gray-50">
                            {currentUser?.photoURL ? (
                                <img
                                    referrerPolicy='no-referrer'
                                    src={currentUser.photoURL}
                                    alt={currentUser?.displayName || "User avatar"}
                                    className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/30"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                                    {currentUser?.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
                                </div>
                            )}

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-800 truncate">
                                    {currentUser?.displayName || 'Anonymous User'}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                    {currentUser?.email || 'No email provided'}
                                </p>
                            </div>
                        </div>

                        {/* logout btn */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 mt-3 rounded-xl text-sm font-semibold cursor-pointer bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-all duration-200 shadow-sm"
                        >
                            <FaSignOutAlt />
                            <span>Logout</span>
                        </motion.button>
                    </div>
                </aside>

                {/* --- Main Content Area (Outlet) --- */}
                <main className="flex-1 min-w-0 min-h-screen md:ml-[240px]">
                    <Outlet />
                </main>

            </div>
        </div>
    );
};

export default DashboardLayout;