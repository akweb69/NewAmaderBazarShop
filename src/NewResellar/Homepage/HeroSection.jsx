import React from 'react';
import Banner from './Banner';
import HeroVideoSlider from './HeroVideoSlider';
import TopCategories from './TopCategories';
import ProductSection from './ProductSection';
import Notice from '../../components/Notice';

const HeroSection = () => {
    return (
        <div className='text-black'>

            <div className="">
                <Notice />
            </div>

            <Banner />
            <HeroVideoSlider />
            <TopCategories />
            <ProductSection />

        </div>
    );
};

export default HeroSection;