import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../Context/MyContext";

const useGetUserData = () => {
  const base_url = import.meta.env.VITE_BASE_URL;
  const { currentUser, currentUserLoading } = useAuth();

  const email = currentUser?.email;

  const {
    data: userData = null,
    isLoading: userDataLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["userData", email],
    enabled: !currentUserLoading && !!email,
    queryFn: async () => {
      const res = await axios.get(`${base_url}/users/${email}`);
      return res.data;
    },
  });

  return {
    userData,
    userDataLoading,
    refetch,
    error,
  };
};

export default useGetUserData;
