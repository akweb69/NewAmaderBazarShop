import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Signup from './NewResellar/Auth/Signup'
import HomePageLayout from './NewResellar/Homepage/HomePageLayout'
import Signin from './NewResellar/Auth/Signin'
import HeroSection from './NewResellar/Homepage/HeroSection'
import Cat_Prod_page from './NewResellar/Homepage/Cat_Prod_page'
import Prod_Details_Page from './NewResellar/Homepage/Prod_Details_Page'
import BottomCategory from './NewResellar/Homepage/BottomCategory'
import Search from './NewResellar/Homepage/Search'
import Wishlist from './NewResellar/Homepage/Wishlist'
import CodProductSection from './COD_Products/CodProductSection'
import CodProductDetails from './COD_Products/CodProductDetails'
import EmergencyProductRequest from './EmergencyProducts/EmergencyProductRequest'
import PrivateRoute from './PrivateRoutes/PrivateRoute'
import DashboardLayout from './PrivateRoutes/DashboardLayout'
import Dashboard from './PrivateRoutes/Dashboard'
import MyOrders from './PrivateRoutes/MyOrders'
import MyCarts from './PrivateRoutes/MyCarts'
import MyEMRProductRequest from './PrivateRoutes/MyEMRProductRequest'
import RefferSystem from './PrivateRoutes/RefferSystem'
import MakeWithdraw from './PrivateRoutes/MakeWithdraw'
import HeroSectionManagement from './SubDomainWebsite/HeroSectionManagement'
import SubProduct from './SubDomainWebsite/SubProduct'
import Sub_ContactManagement from './SubDomainWebsite/Sub_ContactManagement'
import RefferIncomeWithdraw from './PrivateRoutes/RefferIncomeWithdraw'
import Loader from './Loader/Loader'
import ImageSearchProductsPage from './components/ImageSearchProductsPage'
import AllBlogs from './components/AllBlogs'
import Blog from './components/Blog'
import MyCodOrders from './COD_Products/MyCodOrders'
import SubWeb from './COD_Products/SubWebFront/SubWeb';


function App() {
  return (
    <div className="w-full max-w-[2000px] mx-auto ">
      <Routes>
        <Route path="/" element={<HomePageLayout />}>
          <Route index element={<HeroSection />} />
          <Route path="/category/products" element={<Cat_Prod_page />} />
          <Route path="/product/:id" element={<Prod_Details_Page />} />
          <Route path="/category_form_bottom_nav" element={<BottomCategory />} />
          <Route path="/search_by_text" element={<Search />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/blogs" element={<AllBlogs />} />
          <Route path="/blogs/:id" element={<Blog />} />
          <Route path="/cod_products" element={<CodProductSection />} />
          <Route path="/cod-product/:id" element={<CodProductDetails />} />
          <Route path="/emr_products" element={<EmergencyProductRequest />} />
          <Route path="/search_by_img/:img_url" element={<ImageSearchProductsPage />} />
          <Route path="/products" element={<Search />} />
          <Route path="/about" element={<Navigate to="/blogs" replace />} />
          <Route path="/contact" element={<Navigate to="/emr_products" replace />} />
        </Route>

        {/* authentication routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/login" element={<Navigate to="/signin" replace />} />
        <Route path="/account" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/loader" element={<Loader />} />



        <Route path="/web/:userId" element={<SubWeb />} />


        {/* user dashboard routes starts here */}

        <Route
          path="/user/dashboard"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="my_carts" element={<MyCarts />} />
          <Route path="my_emr_requests" element={<MyEMRProductRequest />} />
          <Route path="my_orders" element={<MyOrders />} />
          <Route path="my_cod_orders" element={<MyCodOrders />} />
          <Route path="reffer_system" element={<RefferSystem />} />
          <Route path="reffer_income/withdraw" element={<RefferIncomeWithdraw />} />
          <Route path="make_withdraw" element={<MakeWithdraw />} />

          {/* sub domain website managements--- routes */}
          <Route path="manage_hero_section" element={<HeroSectionManagement />} />
          <Route path="manage_contact_section" element={<Sub_ContactManagement />} />
          <Route path="manage_sub_products" element={<SubProduct />} />

        </Route>

        <Route
          path="*"
          element={
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
              <h1 className="text-6xl font-extrabold text-blue-600 mb-2">404</h1>
              <p className="text-xl font-semibold text-gray-800 mb-2">Page Not Found</p>
              <p className="text-sm text-gray-500 mb-6">The page you are looking for does not exist or has been moved.</p>
              <Link
                to="/"
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          }
        />

      </Routes>
    </div>


  )
}

export default App