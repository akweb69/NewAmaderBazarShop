import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../NewResellar/Context/MyContext";

const PrivateRoute = ({ children }) => {
    const { currentUser, currentUserLoading } = useAuth();
    const location = useLocation();

    if (currentUserLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                Loading...
            </div>
        );
    }

    if (!currentUser) {
        return (
            <Navigate
                to="/signin"
                state={{ from: location }}
                replace
            />
        );
    }

    return children;
};

export default PrivateRoute;