import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const useCodProducts = () => {
  const base_url = import.meta.env.VITE_BASE_URL;

  const {
    data: codProducts = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["cod-products"],
    queryFn: async () => {
      const res = await axios.get(`${base_url}/cod-product`);
      return res.data;
    },
  });

  return {
    codProducts,
    cod_product_loading: isLoading,
    isError,
    error,
    refetch,
  };
};

export default useCodProducts;
