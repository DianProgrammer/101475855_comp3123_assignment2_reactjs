import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";

function NotFound() {

    return (
        <Container className="mt-4">

            {/* Show this message when user enters
                a URL that does not exist in our application. */}
            <h2>404 - Page Not Found</h2>

            <p>The page you are looking for does not exist.</p>

            {/* Check if user is logged in to send them
                back to the correct page. */}
            <Button
                as={Link}
                to={localStorage.getItem("token") ? "/employees" : "/login"}
            >
                Go Back
            </Button>

        </Container>
    );
}

export default NotFound;