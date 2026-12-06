import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Container, Table, Button, Form, Alert } from "react-bootstrap";
import api from "../services/api";

function EmployeeList() {

    // Define the states for employee list and also
    // the values that user enters for searching employees.
    const [employees, setEmployees] = useState([]);
    const [department, setDepartment] = useState("");
    const [position, setPosition] = useState("");

    // Define the states for showing messages to user
    // and checking if we are still getting data from backend.
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    const imageUrl = import.meta.env.VITE_IMAGE_URL;

    // Define the function for getting all employees
    // that belongs to the current user from backend.
    const getEmployees = async () => {

        setLoading(true);
        setError("");

        try {
            const response = await api.get("/emp/employees");
            setEmployees(response.data.employees);
        } catch (err) {
            setError(err.response?.data?.message || "Could not get employees.");
        } finally {
            setLoading(false);
        }
    };

    // Call the getEmployees function when we open this page
    // because we want to show the list of employees.
    useEffect(() => {
        getEmployees();
    }, []);

    // Define the function for searching employees based on
    // department or position that user enters in the form.
    const handleSearch = async (e) => {

        e.preventDefault();
        setError("");
        setSuccess("");

        if (!department.trim() && !position.trim()) {
            setError("Please enter department or position.");
            return;
        }

        const params = {};

        // Only send the fields that user entered because
        // user can search with one field or both of them.
        if (department.trim()) {
            params.department = department.trim();
        }

        if (position.trim()) {
            params.position = position.trim();
        }

        setLoading(true);

        try {
            const response = await api.get("/emp/employees/search", {
                params: params
            });

            setEmployees(response.data.employees);

        } catch (err) {
            setError(err.response?.data?.message || "Search failed.");
        } finally {
            setLoading(false);
        }
    };

    // Clear the values of search inputs and get
    // all employees again from our backend.
    const handleClear = () => {
        setDepartment("");
        setPosition("");
        setSuccess("");
        getEmployees();
    };

    // Define the function for deleting employee based on ID
    // but first we need to get confirmation from user.
    const handleDelete = async (id) => {

        if (!window.confirm("Are you sure you want to delete this employee?")) {
            return;
        }

        setError("");
        setSuccess("");
        setDeleting(true);

        try {

            // Send employee ID as query parameter because
            // this is how we defined the delete route in backend.
            await api.delete("/emp/employees", {
                params: { eid: id }
            });

            // Remove the deleted employee from the current list
            // because we don't need to show it anymore.
            setEmployees((previousEmployees) =>
                previousEmployees.filter((employee) => employee._id !== id)
            );

            setSuccess("Employee deleted successfully.");

        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Container className="mt-4">

            <h2>Employee List</h2>

            <Button
                as={Link}
                to="/employees/add"
                variant="primary"
                className="mb-3"
            >
                Add Employee
            </Button>

            {/* Show the messages if we have any error
                or employee was deleted successfully. */}
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            {/* Search form section for department and position */}
            <Form onSubmit={handleSearch} className="mb-4">

                <Form.Group className="mb-2" controlId="department">
                    <Form.Label>Department</Form.Label>
                    <Form.Control
                        type="text"
                        value={department}
                        maxLength={100}
                        onChange={(e) => setDepartment(e.target.value)}
                    />
                </Form.Group>

                <Form.Group className="mb-2" controlId="position">
                    <Form.Label>Position</Form.Label>
                    <Form.Control
                        type="text"
                        value={position}
                        maxLength={100}
                        onChange={(e) => setPosition(e.target.value)}
                    />
                </Form.Group>

                <Button
                    type="submit"
                    className="me-2"
                    disabled={loading || deleting}
                >
                    Search
                </Button>

                <Button
                    type="button"
                    variant="secondary"
                    onClick={handleClear}
                    disabled={loading || deleting}
                >
                    Clear
                </Button>

            </Form>

            {/* Check if we are still loading the employees
                or there is no employee to show in the table. */}
            {loading ? (
                <p>Loading employees...</p>
            ) : employees.length === 0 ? (
                <p>No employees found.</p>
            ) : (

                <Table striped bordered hover responsive>

                    <thead>
                        <tr>
                            <th>Picture</th>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Position</th>
                            <th>Department</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {/* Use map to show each employee
                            in a separate row inside the table. */}
                        {employees.map((employee) => (

                            <tr key={employee._id}>

                                <td>
                                    {employee.profile_picture ? (
                                        <img
                                            src={imageUrl + employee.profile_picture}
                                            alt="Employee profile"
                                            width="50"
                                            height="50"
                                            style={{ objectFit: "cover" }}
                                        />
                                    ) : (
                                        "No Picture"
                                    )}
                                </td>

                                <td>{employee.first_name}</td>
                                <td>{employee.last_name}</td>
                                <td>{employee.position}</td>
                                <td>{employee.department}</td>

                                <td>
                                    <Button
                                        as={Link}
                                        to={`/employees/${employee._id}`}
                                        variant="primary"
                                        size="sm"
                                        className="me-1"
                                    >
                                        View
                                    </Button>

                                    <Button
                                        as={Link}
                                        to={`/employees/${employee._id}/edit`}
                                        variant="warning"
                                        size="sm"
                                        className="me-1"
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        variant="danger"
                                        size="sm"
                                        disabled={deleting}
                                        onClick={() => handleDelete(employee._id)}
                                    >
                                        Delete
                                    </Button>
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </Table>
            )}

        </Container>
    );
}

export default EmployeeList;