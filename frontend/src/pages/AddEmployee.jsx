import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Form, Button, Alert } from "react-bootstrap";
import api from "../services/api";

function AddEmployee() {

    const navigate = useNavigate();

    // Define the states for each field that we have
    // in our employee model to keep the information
    // that user is entering inside the form.
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [position, setPosition] = useState("");
    const [salary, setSalary] = useState("");
    const [dateOfJoining, setDateOfJoining] = useState("");
    const [department, setDepartment] = useState("");

    // Define the states for profile picture and preview
    // because we want to show the picture before uploading it.
    const [picture, setPicture] = useState(null);
    const [preview, setPreview] = useState("");

    // Define the states for error message and loading section.
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // This function will be called when user selects a picture
    // and we need to check the type and size of the selected file.
    const handlePicture = (e) => {

        const file = e.target.files[0];

        setError("");
        setPicture(null);
        setPreview("");

        if (!file) {
            return;
        }

        // Define the types of pictures that we are
        // allowing user to upload based on our requirements.
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPEG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        // Check the size of picture because the maximum
        // size that user can upload is 2 MB.
        if (file.size > 2 * 1024 * 1024) {
            setError("Picture size cannot be more than 2 MB.");
            e.target.value = "";
            return;
        }

        setPicture(file);

        // Read the selected picture to show a preview
        // before user submits the employee information.
        const reader = new FileReader();

        reader.onload = () => {
            setPreview(reader.result);
        };

        reader.readAsDataURL(file);
    };

    // Define the function for adding a new employee
    // when user clicks on the submit button.
    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        // Check all required fields before sending
        // the information to our backend API.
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

        // Check the length of first name and last name
        // based on the validation in our employee model.
        if (
            firstName.trim().length < 2 ||
            firstName.trim().length > 50 ||
            lastName.trim().length < 2 ||
            lastName.trim().length > 50
        ) {
            setError("First name and last name must be between 2 and 50 characters.");
            return;
        }

        // Check the format of email before sending it.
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

        // Salary should be a valid number and
        // it cannot be a negative number.
        if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
            setError("Please enter a valid salary.");
            return;
        }

        setLoading(true);

        try {

            // Here we are using FormData instead of a normal
            // object because we need to send employee information
            // and also the profile picture in the same request.
            const formData = new FormData();

            formData.append("first_name", firstName.trim());
            formData.append("last_name", lastName.trim());
            formData.append("email", email.trim());
            formData.append("position", position.trim());
            formData.append("salary", salary);
            formData.append("date_of_joining", dateOfJoining);
            formData.append("department", department.trim());

            // Profile picture is not required so we only
            // add it to FormData if user selected a picture.
            if (picture) {
                formData.append("profile_picture", picture);
            }

            // Send the POST request to our backend
            // for creating a new employee in database.
            await api.post("/emp/employees", formData);

            // After creating the employee successfully
            // send the user back to the employee list page.
            navigate("/employees");

        } catch (err) {

            // Show the error message from backend
            // if employee was not created successfully.
            setError(
                err.response?.data?.message ||
                "Could not add employee."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="mt-4 mb-4">

            <h2>Add Employee</h2>

            {error && <Alert variant="danger">{error}</Alert>}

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

                {/* Profile picture section for selecting
                    an optional picture for the employee. */}
                <Form.Group className="mb-3" controlId="picture">
                    <Form.Label>Profile Picture (Optional)</Form.Label>
                    <Form.Control
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePicture}
                    />

                    <Form.Text>
                        JPEG, PNG or WebP. Maximum size: 2 MB.
                    </Form.Text>
                </Form.Group>

                {/* If user selected a picture we show
                    a small preview of it before submitting. */}
                {preview && (
                    <div className="mb-3">
                        <img
                            src={preview}
                            alt="Profile preview"
                            width="100"
                            height="100"
                            style={{ objectFit: "cover" }}
                        />
                    </div>
                )}

                {/* Disable the submit button while
                    we are sending the request to backend. */}
                <Button
                    type="submit"
                    disabled={loading}
                    className="me-2"
                >
                    {loading ? "Adding..." : "Add Employee"}
                </Button>

                <Button
                    as={Link}
                    to="/employees"
                    variant="secondary"
                >
                    Cancel
                </Button>

            </Form>

        </Container>
    );
}

export default AddEmployee;