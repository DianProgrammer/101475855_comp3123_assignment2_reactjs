import { Navbar, Nav, Container, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";

function NavigationBar() {

    const navigate = useNavigate();

    // Here we are removing the token from local storage
    // when the user clicks on the logout button because
    // we don't want the user to access employee pages anymore.
    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg">
            <Container>

                {/* This is the name of our application and also
                    the user can click on it to go back to employee list. */}
                <Navbar.Brand as={Link} to="/employees">
                    Employee Management System
                </Navbar.Brand>

                {/* We are using this toggle to make the navigation
                    work properly when the screen size is smaller. */}
                <Navbar.Toggle aria-controls="main-navbar" />

                <Navbar.Collapse id="main-navbar">

                    {/* Here we have the main links that the user
                        needs to navigate between employee pages. */}
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/employees">
                            Employees
                        </Nav.Link>

                        <Nav.Link as={Link} to="/employees/add">
                            Add Employee
                        </Nav.Link>
                    </Nav>

                    {/* The user can use this button to logout
                        from the application and go back to login page. */}
                    <Button
                        variant="outline-light"
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>

                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default NavigationBar;