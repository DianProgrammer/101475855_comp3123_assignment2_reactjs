import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Import the components that we created
import NavigationBar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Import all pages of our application
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import EmployeeList from "./pages/EmployeeList";
import AddEmployee from "./pages/AddEmployee";
import ViewEmployee from "./pages/ViewEmployee";
import EditEmployee from "./pages/EditEmployee";
import NotFound from "./pages/NotFound";

import "./App.css";

function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Default route of our application */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                {/* Public routes because user does not
                    need to be logged in to access these pages. */}
                <Route path="/login" element={<Login />} />

                <Route path="/signup" element={<Signup />} />

                {/* Employee list page */}
                <Route
                    path="/employees"
                    element={
                        <ProtectedRoute>
                            <NavigationBar />
                            <EmployeeList />
                        </ProtectedRoute>
                    }
                />

                {/* Add employee page */}
                <Route
                    path="/employees/add"
                    element={
                        <ProtectedRoute>
                            <NavigationBar />
                            <AddEmployee />
                        </ProtectedRoute>
                    }
                />

                {/* View employee page based on employee ID */}
                <Route
                    path="/employees/:id"
                    element={
                        <ProtectedRoute>
                            <NavigationBar />
                            <ViewEmployee />
                        </ProtectedRoute>
                    }
                />

                {/* Edit employee page based on employee ID */}
                <Route
                    path="/employees/:id/edit"
                    element={
                        <ProtectedRoute>
                            <NavigationBar />
                            <EditEmployee />
                        </ProtectedRoute>
                    }
                />

                {/* If user enters a URL that does not exist
                    we show the NotFound page. */}
                <Route path="*" element={<NotFound />} />

            </Routes>

        </BrowserRouter>
    );
}

export default App;