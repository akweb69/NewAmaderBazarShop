import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../Context/MyContext";

const useCarts = () => {
  const base_url = import.meta.env.VITE_BASE_URL;
  const { currentUser, currentUserLoading } = useAuth();

  const {
    data: carts = [],
    isLoading: cartsLoading,
    refetch: cartRefetch,
    error,
  } = useQuery({
    queryKey: ["carts", currentUser?.email],
    enabled: !currentUserLoading && !!currentUser?.email,
    queryFn: async () => {
      const res = await axios.get(`${base_url}/cart/${currentUser.email}`);
      return res.data;
    },
  });

  return {
    carts,
    cartsLoading,
    cartRefetch,
    error,
  };
};

export default useCarts;
