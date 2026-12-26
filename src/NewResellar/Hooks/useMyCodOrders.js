import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../Context/MyContext";

const useMyCodOrders = () => {
  const { currentUser, currentUserLoading } = useAuth();

  const base_url = import.meta.env.VITE_BASE_URL;
  const email = currentUser?.email;

  const {
    data: myCodOrders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-cod-orders", email],
    enabled: !currentUserLoading && !!email,
    queryFn: async () => {
      const { data } = await axios.get(
        `${base_url}/cod_order_management/${email}`,
      );
      return data;
    },
  });

  return {
    myCodOrders,
    isLoading,
    isError,
    error,
    refetch,
  };
};

export default useMyCodOrders;
