import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import useGetUserData from "./useGetUserData";

const useMyOrders = () => {
  const base_url = import.meta.env.VITE_BASE_URL;
  const { userData, userDataLoading } = useGetUserData();

  const email = userData?.user?.email;

  const {
    data: myOrders = [],
    isLoading: myOrdersLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-orders", email],
    enabled: !userDataLoading && !!email,
    queryFn: async () => {
      const { data } = await axios.get(`${base_url}/orders/${email}`);
      return data;
    },
  });

  const paidOrders = myOrders.filter((order) => order.paymentStatus === "PAID");

  const unpaidOrders = myOrders.filter(
    (order) => order.paymentStatus === "PENDING",
  );

  return {
    myOrders,
    paidOrders,
    unpaidOrders,
    myOrdersLoading,
    isError,
    error,
    refetch,
  };
};

export default useMyOrders;
