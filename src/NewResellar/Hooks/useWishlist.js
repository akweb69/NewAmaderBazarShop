import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const useWishlist = (email) => {
  const base_url = import.meta.env.VITE_BASE_URL;

  const {
    data: wishlist = [],
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["wishlist", email],
    enabled: !!email,
    queryFn: async () => {
      const { data } = await axios.get(`${base_url}/wishlist?email=${email}`);
      return data;
    },
  });

  return {
    wishlist,
    isLoading,
    refetch,
    error,
  };
};

export default useWishlist;
