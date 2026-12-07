import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Form, Button, Card, Alert } from "react-bootstrap";
import api from "../services/api";

function Login() {

    const navigate = useNavigate();

    // Here we are using useState to keep the information
    // that the user is entering in the login form.
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    // We also need to keep the error message and loading status
    // because we want to show the user what is happening.
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {

        // We don't want the page to refresh when the user
        // submits the form, so we prevent the default behavior.
        e.preventDefault();
        setError("");

        // Before sending the request to backend, we check
        // if the user entered all the required information.
        if (!username.trim() || !password) {
            setError("Please enter your username or email and password.");
            return;
        }

        setLoading(true);

        try {

            // Here we need to check if the user entered an email
            // or username because in our backend we have two
            // different fields for login with username or email.
            const loginData = {
                password: password
            };

            if (username.includes("@")) {
                loginData.email = username.trim().toLowerCase();
            } else {
                loginData.username = username.trim();
            }

            // Send the login information to our backend API.
            const response = await api.post("/user/login", loginData);

            // After the login is successful, we save the token
            // in local storage because we need it for employee requests.
            localStorage.setItem("token", response.data.token);

            // Now the user is logged in and we can send
            // the user to the main employee list page.
            navigate("/employees", { replace: true });

        } catch (err) {

            // If the user entered wrong information or there
            // is a problem with backend, we show an error message.
            if (err.response?.status === 401) {
                setError("Invalid username, email or password.");
            } else if (err.response?.status === 429) {
                setError("Too many login attempts. Please try again later.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Login failed. Please try again."
                );
            }

        } finally {

            // We need to stop the loading status after the request
            // is finished even if the request was not successful.
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-100">

            <Card className="shadow-sm p-4 w-100" style={{ maxWidth: "450px" }}>

                <h2 className="text-center mb-2">Login</h2>

                <p className="text-center text-muted mb-4">
                    Employee Management System
                </p>

                {/* If we have any error message, we show it
                    at the top of the form so the user can see it. */}
                {error && <Alert variant="danger">{error}</Alert>}

                <Form onSubmit={handleLogin}>

                    <Form.Group className="mb-3" controlId="username">
                        <Form.Label>Username or Email</Form.Label>

                        <Form.Control
                            type="text"
                            placeholder="Enter username or email"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="password">
                        <Form.Label>Password</Form.Label>

                        <Form.Control
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* We disable the login button while the request
                        is running so the user cannot submit it many times. */}
                    <Button
                        variant="primary"
                        type="submit"
                        className="w-100"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </Button>

                </Form>

                {/* If the user doesn't have an account, they can
                    click on this link to go to the signup page. */}
                <p className="text-center mt-3 mb-0">
                    Don't have an account? <Link to="/signup">Sign Up</Link>
                </p>

            </Card>

        </Container>
    );
}

export default Login;