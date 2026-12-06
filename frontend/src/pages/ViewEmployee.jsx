import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Table, Button, Alert } from "react-bootstrap";
import api from "../services/api";

function ViewEmployee() {

    // Get the employee ID from URL because we need
    // this ID to get the information of selected employee.
    const { id } = useParams();

    // Define the states for keeping employee information
    // and also showing loading and error message to user.
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const imageUrl = import.meta.env.VITE_IMAGE_URL;

    // Here we are using useEffect to get the employee
    // information from backend when we open this page.
    useEffect(() => {

        const getEmployee = async () => {

            setLoading(true);
            setError("");
            setEmployee(null);

            try {

                // Send the GET request with employee ID
                // to get information of this specific employee.
                const response = await api.get(`/emp/employees/${id}`);

                setEmployee(response.data.employee);

            } catch (err) {

                // If employee does not exist or does not belong
                // to this user, backend will return an error.
                setError(
                    err.response?.data?.message ||
                    "Could not get employee information."
                );

            } finally {
                setLoading(false);
            }
        };

        getEmployee();

    }, [id]);

    return (
        <Container className="mt-4 mb-4">

            <h2>Employee Details</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading && <p>Loading employee information...</p>}

            {/* If we received the employee information from backend
                we can show all the fields inside a simple table. */}
            {!loading && employee && (
                <>

                    {/* Check if employee has a profile picture
                        before showing the picture on this page. */}
                    <div className="mb-3">

                        {employee.profile_picture ? (
                            <img
                                src={imageUrl + employee.profile_picture}
                                alt="Employee profile"
                                width="120"
                                height="120"
                                style={{ objectFit: "cover" }}
                            />
                        ) : (
                            <p>No Profile Picture</p>
                        )}

                    </div>

                    <Table bordered striped responsive>
                        <tbody>

                            <tr>
                                <th>First Name</th>
                                <td>{employee.first_name}</td>
                            </tr>

                            <tr>
                                <th>Last Name</th>
                                <td>{employee.last_name}</td>
                            </tr>

                            <tr>
                                <th>Email</th>
                                <td>{employee.email}</td>
                            </tr>

                            <tr>
                                <th>Position</th>
                                <td>{employee.position}</td>
                            </tr>

                            <tr>
                                <th>Department</th>
                                <td>{employee.department}</td>
                            </tr>

                            <tr>
                                <th>Salary</th>
                                <td>${Number(employee.salary).toLocaleString("en-CA", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}</td>
                            </tr>

                            <tr>
                                <th>Date of Joining</th>
                                <td>{employee.date_of_joining.split("T")[0]}</td>
                            </tr>

                        </tbody>
                    </Table>

                    {/* User can click on this button if they
                        want to update information of this employee. */}
                    <Button
                        as={Link}
                        to={`/employees/${id}/edit`}
                        variant="warning"
                        className="me-2"
                    >
                        Edit Employee
                    </Button>

                </>
            )}

            {/* This button is for going back to employee list
                even if we could not get employee information. */}
            <Button
                as={Link}
                to="/employees"
                variant="secondary"
            >
                Back
            </Button>

        </Container>
    );
}

export default ViewEmployee;