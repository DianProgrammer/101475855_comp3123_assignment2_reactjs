import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {

    // Here we are getting the token from local storage
    // to check if the user already logged in to the application.
    const token = localStorage.getItem("token");

    // If we don't have any token in local storage, it means
    // the user is not logged in and should not be able to
    // access the employee pages, so we send the user to login page.
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // If we have the token, we can show the requested page
    // to the user and let the user continue using the application.
    return children;
}

export default ProtectedRoute;