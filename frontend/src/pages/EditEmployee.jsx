import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Container, Form, Button, Alert } from "react-bootstrap";
import api from "../services/api";

function EditEmployee() {

    // Get the employee ID from URL because we need it
    // for getting and updating employee information.
    const { id } = useParams();
    const navigate = useNavigate();

    // Define the states for each field that we have
    // inside our employee model in backend.
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [position, setPosition] = useState("");
    const [salary, setSalary] = useState("");
    const [dateOfJoining, setDateOfJoining] = useState("");
    const [department, setDepartment] = useState("");

    // Define the states for current picture and new picture
    // because user may want to change the profile picture.
    const [currentPicture, setCurrentPicture] = useState("");
    const [picture, setPicture] = useState(null);
    const [preview, setPreview] = useState("");

    // Define the states for loading and error messages.
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [employeeFound, setEmployeeFound] = useState(false);

    const imageUrl = import.meta.env.VITE_IMAGE_URL;

    // Get employee information when we open this page
    // and put the previous information inside each input.
    useEffect(() => {

        const getEmployee = async () => {

            setLoading(true);
            setError("");
            setEmployeeFound(false);

            try {

                const response = await api.get(`/emp/employees/${id}`);

                const employee = response.data.employee;

                // Set the previous values of employee
                // so user does not need to enter everything again.
                setFirstName(employee.first_name);
                setLastName(employee.last_name);
                setEmail(employee.email);
                setPosition(employee.position);
                setSalary(employee.salary);
                setDateOfJoining(employee.date_of_joining.split("T")[0]);
                setDepartment(employee.department);
                setCurrentPicture(employee.profile_picture);

                setPicture(null);
                setPreview("");
                setEmployeeFound(true);

            } catch (err) {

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

    // Define the function for selecting a new picture
    // and checking the type and size of selected picture.
    const handlePicture = (e) => {

        const file = e.target.files[0];

        setError("");
        setPicture(null);
        setPreview("");

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        // Check if the selected picture has a valid type.
        if (!allowedTypes.includes(file.type)) {
            setError("Only JPEG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        // Check if the size of picture is more than 2 MB.
        if (file.size > 2 * 1024 * 1024) {
            setError("Picture size cannot be more than 2 MB.");
            e.target.value = "";
            return;
        }

        setPicture(file);

        // Read the new picture to show it to user
        // before updating the employee information.
        const reader = new FileReader();

        reader.onload = () => {
            setPreview(reader.result);
        };

        reader.readAsDataURL(file);
    };

    // Define the function for updating employee information
    // when user clicks on the update button.
    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        // Check all required fields before sending
        // the updated information to backend.
        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !email.trim() ||
            !position.trim() ||
            salary === "" ||
            !dateOfJoining ||
            !department.trim()
        ) {
            setError("Please fill all required fields.");
            return;
        }

        // Check the minimum and maximum length of names.
        if (
            firstName.trim().length < 2 ||
            firstName.trim().length > 50 ||
            lastName.trim().length < 2 ||
            lastName.trim().length > 50
        ) {
            setError("First name and last name must be between 2 and 50 characters.");
            return;
        }

        // Check the format of email.
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Please enter a valid email.");
            return;
        }

        // Check the length of position and department.
        if (
            position.trim().length > 100 ||
            department.trim().length > 100
        ) {
            setError("Position and department cannot be more than 100 characters.");
            return;
        }

        // Check if salary is a valid number.
        if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
            setError("Please enter a valid salary.");
            return;
        }

        setSaving(true);

        try {

            // Use FormData because user can update employee
            // information and also upload a new profile picture.
            const formData = new FormData();

            formData.append("first_name", firstName.trim());
            formData.append("last_name", lastName.trim());
            formData.append("email", email.trim());
            formData.append("position", position.trim());
            formData.append("salary", salary);
            formData.append("date_of_joining", dateOfJoining);
            formData.append("department", department.trim());

            // Only send the picture if user selected a new one
            // otherwise backend will keep the previous picture.
            if (picture) {
                formData.append("profile_picture", picture);
            }

            // Send PUT request with employee ID to update
            // the information of this employee in database.
            await api.put(`/emp/employees/${id}`, formData);

            // Go back to employee list after updating.
            navigate("/employees");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Could not update employee."
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <Container className="mt-4 mb-4">

            <h2>Edit Employee</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading && <p>Loading employee information...</p>}

            {/* Only show the form if we could get
                the employee information from backend. */}
            {!loading && employeeFound && (

                <Form onSubmit={handleSubmit}>

                    {/* First name section */}
                    <Form.Group className="mb-3" controlId="firstName">
                        <Form.Label>First Name</Form.Label>
                        <Form.Control
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Last name section */}
                    <Form.Group className="mb-3" controlId="lastName">
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Email section */}
                    <Form.Group className="mb-3" controlId="email">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Position section */}
                    <Form.Group className="mb-3" controlId="position">
                        <Form.Label>Position</Form.Label>
                        <Form.Control
                            type="text"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Salary section */}
                    <Form.Group className="mb-3" controlId="salary">
                        <Form.Label>Salary</Form.Label>
                        <Form.Control
                            type="number"
                            min="0"
                            step="0.01"
                            value={salary}
                            onChange={(e) => setSalary(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Date of joining section */}
                    <Form.Group className="mb-3" controlId="dateOfJoining">
                        <Form.Label>Date of Joining</Form.Label>
                        <Form.Control
                            type="date"
                            value={dateOfJoining}
                            onChange={(e) => setDateOfJoining(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Department section */}
                    <Form.Group className="mb-3" controlId="department">
                        <Form.Label>Department</Form.Label>
                        <Form.Control
                            type="text"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            required
                        />
                    </Form.Group>

                    {/* Show the current picture of employee
                        if employee already has a profile picture. */}
                    <div className="mb-3">

                        <p>Current Profile Picture:</p>

                        {currentPicture ? (
                            <img
                                src={imageUrl + currentPicture}
                                alt="Current profile"
                                width="100"
                                height="100"
                                style={{ objectFit: "cover" }}
                            />
                        ) : (
                            <p>No Profile Picture</p>
                        )}

                    </div>

                    {/* User can select a new picture if
                        they want to replace the current picture. */}
                    <Form.Group className="mb-3" controlId="picture">
                        <Form.Label>New Profile Picture (Optional)</Form.Label>
                        <Form.Control
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePicture}
                        />

                        <Form.Text>
                            JPEG, PNG or WebP. Maximum size: 2 MB.
                        </Form.Text>
                    </Form.Group>

                    {/* Show the preview of new picture
                        if user selected a new profile picture. */}
                    {preview && (
                        <div className="mb-3">
                            <p>New Picture Preview:</p>

                            <img
                                src={preview}
                                alt="New profile preview"
                                width="100"
                                height="100"
                                style={{ objectFit: "cover" }}
                            />
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={saving}
                        className="me-2"
                    >
                        {saving ? "Updating..." : "Update Employee"}
                    </Button>

                    <Button
                        as={Link}
                        to="/employees"
                        variant="secondary"
                    >
                        Cancel
                    </Button>

                </Form>
            )}

            {!loading && !employeeFound && (
                <Button
                    as={Link}
                    to="/employees"
                    variant="secondary"
                >
                    Back
                </Button>
            )}

        </Container>
    );
}

export default EditEmployee;