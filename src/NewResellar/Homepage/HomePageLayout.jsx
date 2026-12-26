import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import AsideBar from './AsideBar';
import Footer from '../../components/Footer';
import BottomNavbar from './BottomNavbar';

const HomePageLayout = () => {
    const location = useLocation();
    const pathname = location.pathname;

    // Hide navbar on these routes
    const hideNavbarRoutes = ['/signup', '/signin'];
    const showNavbar = !hideNavbarRoutes.includes(pathname);

    return (
        <div className="flex bg-white/98 w-full">
            {/* Sidebar for desktop */}
            <div className="hidden md:block w-60 shrink-0">
                <div className="fixed top-0 h-screen">
                    <AsideBar />
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 flex flex-col min-h-screen">
                {/* showNavbar লজিকটি এখানে প্রয়োগ করা হলো */}
                <div className="sticky top-0 z-50">
                    {showNavbar && <Navbar />}
                </div>

                <main className="flex-1 min-h-screen">
                    <Outlet />
                </main>

                <Footer />

                {/* মোবাইলের জন্য BottomNavbar প্রয়োজন হলে নিচের লাইনটি আনকমেন্ট করুন */}
                {/* {showNavbar && <BottomNavbar />} */}
                {showNavbar && (
                    <div className="block md:hidden">
                        <BottomNavbar />
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomePageLayout;