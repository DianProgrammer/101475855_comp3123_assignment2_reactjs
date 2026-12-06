//Define Authentication Middleware: path = ../middleware/auth
const auth = require("../middleware/auth");

//Define Upload Middleware: path = ../middleware/upload
const { upload, validateImage } = require("../middleware/upload");

//Define Employee Controller : path = ../controllers/employeeController
const {
    createEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    searchEmployees,
    checkEmployeeOwnership
} = require("../controllers/employeeController");

const express = require("express");

//Define the Router
const router = express.Router();

//Apply JWT Authentication to all Employee Routes
router.use(auth);

//GET Method - path : /employees
router.get("/employees", getEmployees);

//POST Method - path : /employees
//Upload and validate the profile picture before creating employee
router.post(
    "/employees",
    upload.single("profile_picture"),
    validateImage,
    createEmployee
);

//GET Method - path : /employees/search
//Put search route before employee ID route
router.get("/employees/search", searchEmployees);

//GET Employee by ID - path : /employees/:eid
router.get("/employees/:eid", getEmployeeById);

//PUT Employee by ID - path : /employees/:eid
//Check employee ownership before uploading a new picture
//Validate the picture before updating employee information
router.put(
    "/employees/:eid",
    checkEmployeeOwnership,
    upload.single("profile_picture"),
    validateImage,
    updateEmployee
);

//DELETE Employee by ID - path : /employees?eid=xxx
router.delete("/employees", deleteEmployee);

//export section
module.exports = router;
