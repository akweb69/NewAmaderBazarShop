import axios from 'axios';
import React from 'react';
import { HiSpeakerphone } from 'react-icons/hi';

const Notice = () => {
    const base_url = import.meta.env.VITE_BASE_URL;
    const [notice, setNotice] = React.useState(null);
    const loadNotice = async () => {
        const res = await axios.get(`${base_url}/notice`);
        setNotice(res.data);
    }

    React.useEffect(() => {
        loadNotice();
    }, []);

    return (
        <div className='w-full flex gap-1 items-center'>
            <div className="bg-green-300/20 p-2">
                <HiSpeakerphone className='text-2xl text-green-500' />

            </div>
            <div className="">
                <marquee className='text-sm text-green-500' direction='left' scrollamount="5">
                    {notice ? notice?.text : 'No notice found'}
                </marquee>
            </div>
        </div>
    );
};

export default Notice;