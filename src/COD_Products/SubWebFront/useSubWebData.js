import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useParams } from "react-router-dom";

const useSubWebData = () => {
  const base_url = import.meta.env.VITE_BASE_URL;
  const { userId } = useParams();

  const {
    data: subWebData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["sub-web-data", userId],
    queryFn: async () => {
      const { data } = await axios.get(
        `${base_url}/get_sub_web_data/${userId}`,
      );
      return data;
    },
    enabled: !!userId,
  });

  return {
    subWebData,
    isLoading,
    isError,
    error,
    refetch,
  };
};

export default useSubWebData;
