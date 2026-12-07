import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Form, Button, Card, Alert } from "react-bootstrap";
import api from "../services/api";

function Signup() {

    const navigate = useNavigate();

    // Define the states for username, email and password
    // because we need to keep the information that user
    // is entering inside each input of the signup form.
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Define these two states for showing the error message
    // and also checking if the request is still in progress.
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // This function will be called when the user
    // clicks on the signup button and submits the form.
    const handleSignup = async (e) => {

        e.preventDefault();
        setError("");

        // First we need to check if all of the required
        // information are entered by the user or not.
        if (!username.trim() || !email.trim() || !password) {
            setError("Username, email and password are required.");
            return;
        }

        // Check the length of username based on the same
        // minimum and maximum length that we have in backend.
        if (username.trim().length < 3 || username.trim().length > 30) {
            setError("Username must be between 3 and 30 characters.");
            return;
        }

        // Here we are checking the format of email before
        // sending the information to our backend API.
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        // Check the length of password based on the
        // validation that we already defined in userController.
        if (password.length < 8 || password.length > 128) {
            setError("Password must be between 8 and 128 characters.");
            return;
        }

        setLoading(true);

        try {

            // Send the information that user entered to
            // the signup endpoint for creating a new user.
            await api.post("/user/signup", {
                username: username.trim(),
                email: email.trim().toLowerCase(),
                password: password
            });

            // If the user account is created successfully,
            // we send the user to login page to login
            // with the username or email and password.
            navigate("/login", { replace: true });

        } catch (err) {

            // If the username or email already exists
            // in our database, we show this error to the user.
            if (err.response?.status === 409) {
                setError("Username or email already exists.");
            }

            // If the user sends too many requests in a short
            // time, backend will return the status code 429.
            else if (err.response?.status === 429) {
                setError("Too many signup attempts. Please try again later.");
            }

            // For other errors we try to get the message
            // from backend and show it inside the form.
            else {
                setError(
                    err.response?.data?.message ||
                    "Signup failed. Please try again."
                );
            }

        } finally {

            // After finishing the request we change the
            // loading status to false to enable the button again.
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-100">

            <Card className="shadow-sm p-4 w-100" style={{ maxWidth: "450px" }}>

                <h2 className="text-center mb-2">Sign Up</h2>

                <p className="text-center text-muted mb-4">
                    Employee Management System
                </p>

                {/* Show the error message here if there is
                    any problem with the information or request. */}
                {error && <Alert variant="danger">{error}</Alert>}

                <Form onSubmit={handleSignup}>

                    <Form.Group className="mb-3" controlId="username">
                        <Form.Label>Username</Form.Label>

                        <Form.Control
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />

                        <Form.Text className="text-muted">
                            Between 3 and 30 characters.
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="email">
                        <Form.Label>Email</Form.Label>

                        <Form.Control
                            type="email"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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

                        <Form.Text className="text-muted">
                            Between 8 and 128 characters.
                        </Form.Text>
                    </Form.Group>

                    {/* Disable the button when we are sending
                        the request to prevent multiple submissions. */}
                    <Button
                        variant="primary"
                        type="submit"
                        className="w-100"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Sign Up"}
                    </Button>

                </Form>

                {/* If the user already has an account, the user
                    can use this link to go back to login page. */}
                <p className="text-center mt-3 mb-0">
                    Already have an account? <Link to="/login">Login</Link>
                </p>

            </Card>

        </Container>
    );
}

export default Signup;