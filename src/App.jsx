import { Routes, Route } from 'react-router-dom'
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
          <Route path="/cod_products" element={<CodProductSection />} />
          <Route path="/cod-product/:id" element={<CodProductDetails />} />
        </Route>

        {/* authentication routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<Signin />} />


        {/* user dashboard routes starts here */}

      </Routes>
    </div>


  )
}

export default App