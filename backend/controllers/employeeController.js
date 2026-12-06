//Define the Employee Model: path = ../models/Employee
const Employee = require("../models/Employee");

//Define mongoose for validating Employee ID
const mongoose = require("mongoose")

//Define fs for deleting employee profile pictures
const fs = require("fs").promises;

//Define path for getting the location of pictures
const path = require("path");

//Define a function for deleting employee profile pictures
//We use this function when employee picture is replaced or deleted
const deletePicture = async (picturePath) => {

    //Check if the employee has a profile picture
    if (!picturePath) {
        return;
    }

    //Get the file name from the picture path
    const fileName = path.basename(picturePath);

    //Get the location of picture inside uploads folder
    const filePath = path.join(__dirname, "../uploads", fileName);

    //Try to delete the picture from uploads folder
    try {
        await fs.unlink(filePath);
    }

    //catch section
    catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Could not delete profile picture");
        }
    }
};


//POST : path = /api/v1/emp/employees
//Define the createEmployee function
const createEmployee = async (request, response, next) => {

    //Get the path of uploaded picture if user uploaded one
    const profilePicture = request.file
        ? "/uploads/" + request.file.filename
        : "";

    //try section
    try {

        //Get employee data from body by request
        const {
            first_name,
            last_name,
            email,
            position,
            salary,
            date_of_joining,
            department
        } = request.body || {};

        //if statement : check each field
        if (
            first_name === undefined ||
            last_name === undefined ||
            email === undefined ||
            position === undefined ||
            salary === undefined ||
            date_of_joining === undefined ||
            department === undefined
        ) {

            //Delete uploaded picture because employee was not created
            await deletePicture(profilePicture);

            //return the status code (400)
            return response.status(400).json({
                message: "All Employee fields are required!"
            });
        }

        //Create new Employee
        const employee = await Employee.create({
            first_name,
            last_name,
            email,
            position,
            salary,
            date_of_joining,
            department,

            //Save only the path of picture in database
            profile_picture: profilePicture,

            //Get employee owner from authenticated JWT
            user: request.userId
        });

        //return status code (201)
        return response.status(201).json({
            message: "Employee created successfully!",
            employee: employee
        });

    }

    //catch section
    catch (error) {

        //Delete uploaded picture if employee creation failed
        await deletePicture(profilePicture);

        next(error);
    }
};


//GET - path : /api/v1/emp/employees
//Define the getEmployees function
const getEmployees = async (request, response, next) => {

    //try section
    try {
        //find employees owned by authenticated user
        const employees = await Employee.find({
            user: request.userId
        });

        //return status code (200)
        return response.status(200).json({
            //show the message content
            message: "Employees retrieved successfully!",
            employees: employees
        });

    }
    //catch section
    catch (error) {
        next(error);
    }
};


//GET Method - path : /api/v1/emp/employees/:eid
//Define the getEmployeeById function 
const getEmployeeById = async(request, response, next) => {
    //try section 
    try{
        //Get employee ID from request params
        const {eid} = request.params

        //if statement - Check if the employee ID is valid?
        if(!mongoose.isValidObjectId(eid)){
            //return status code(400)
            return response.status(400).json({
                //show the message content 
                message: "Invalid Employee ID!"
            })
        }

        //Find Employee by ID & authenticated User
        const employee = await Employee.findOne({
            _id: eid, 
            user: request.userId
        })

        //if statement : check if the employee exists?
        if(!employee){
            //return status code (404)
            return response.status(404).json({
                //show the message content 
                message : "Employee not found!"
            })
        }

        //return status code(200) : succesfull 
        return response.status(200).json({
            //show the message content 
            message : "Employee retrieved successfully", 
            employee: employee
        })
    }

    //catch section 
    catch(error){
        next(error)
    }
}


//Check employee ownership before uploading a new picture
const checkEmployeeOwnership = async (request, response, next) => {

    //try section
    try {

        //Get employee ID from request params
        const { eid } = request.params;

        //Check if employee ID is valid
        if (!mongoose.isValidObjectId(eid)) {
            return response.status(400).json({
                message: "Invalid Employee ID!"
            });
        }

        //Find employee belonging to authenticated user
        const employee = await Employee.findOne({
            _id: eid,
            user: request.userId
        });

        //Check if employee exists and belongs to this user
        if (!employee) {
            return response.status(404).json({
                message: "Employee not found!"
            });
        }

        //Go to the next middleware for uploading picture
        next();
    }

    //catch section
    catch (error) {
        next(error);
    }
};

//PUT Method - path : /api/v1/emp/employees/:eid
//Define the updateEmployee function
const updateEmployee = async (request, response, next) => {

    //Get the path of new picture if user uploaded one
    const newPicture = request.file
        ? "/uploads/" + request.file.filename
        : "";

    //try section
    try {

        //Get employee ID from request params
        const { eid } = request.params;

        //Get fields that user is allowed to update
        const allowedFields = [
            "first_name", "last_name", "email", "position",
            "salary", "date_of_joining", "department"
        ];

        //Create object for updated data
        const updateData = {};

        //Get only allowed fields from request body
        allowedFields.forEach((field) => {
            if (request.body && request.body[field] !== undefined) {
                updateData[field] = request.body[field];
            }
        });

        //Check if user uploaded a new profile picture
        if (newPicture) {
            updateData.profile_picture = newPicture;
        }

        //Check if user provided any fields for update
        if (Object.keys(updateData).length === 0) {
            return response.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        //Find the employee belonging to authenticated user
        const employee = await Employee.findOne({
            _id: eid,
            user: request.userId
        });

        //Check if employee exists
        if (!employee) {

            await deletePicture(newPicture);

            return response.status(404).json({
                message: "Employee not found!"
            });
        }

        //Save the previous picture path before updating
        const oldPicture = employee.profile_picture;

        //Update employee fields
        employee.set(updateData);

        //Save updated employee in database
        await employee.save();

        //Delete previous picture after successful update
        if (newPicture && oldPicture) {
            await deletePicture(oldPicture);
        }

        //Return status code 200
        return response.status(200).json({
            message: "Employee updated successfully!",
            employee: employee
        });
    }

    //catch section
    catch (error) {

        //Delete new picture if employee update failed
        await deletePicture(newPicture);

        next(error);
    }
};


//DELETE Method - path : /api/v1/emp/employees?eid=xxx
//Define the deleteEmployee function
const deleteEmployee = async (request, response, next) => {

    //try section
    try {
        //Get employee by ID from query params
        const { eid } = request.query;

        //if statement : check the employee ID
        if (!mongoose.isValidObjectId(eid)) {
            //return status code (400)
            return response.status(400).json({
                //show the message error
                message: "Invalid Employee ID"
            });
        }

        //Find and delete Employee belonging to authenticated user
        const employee = await Employee.findOneAndDelete({
            _id: eid,
            user: request.userId
        });

        //if statement : check if the employee exists
        if (!employee) {
            //return status code (404)
            return response.status(404).json({
                //show message error
                message: "Employee not found!"
            });
        }


        //Delete the profile picture when employee is deleted
        await deletePicture(employee.profile_picture);

        //return status code (204) without response body
        return response.status(204).send();

    }

    //catch - error
    catch (error) {
        next(error);
    }
};

//GET Method - path : /api/v1/emp/employees/search
//Define the searchEmployees function
const searchEmployees = async (request, response, next) => {

    //try section
    try {

        //Get department and position from query params
        const { department, position } = request.query;

        //Check if user provided at least one field for searching
        if (department === undefined && position === undefined) {
            return response.status(400).json({
                message: "Department or position is required!"
            });
        }

        //Check the department value before using it for search
        if (department !== undefined &&
            (typeof department !== "string" ||
             department.trim().length === 0 ||
             department.length > 100)) {

            return response.status(400).json({
                message: "Invalid department!"
            });
        }

        //Check the position value before using it for search
        if (position !== undefined &&
            (typeof position !== "string" ||
             position.trim().length === 0 ||
             position.length > 100)) {

            return response.status(400).json({
                message: "Invalid position!"
            });
        }

        //Create the filter and get user ID from authenticated JWT
        //because each user should only search between their own employees
        const filter = {
            user: request.userId
        };

        //Define function for escaping special characters
        //because user input should not directly be used as regex pattern
        const escapeRegex = (value) => {
            return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        };

        //Check if user wants to search by department
        if (department !== undefined) {
            filter.department = {
                $regex: escapeRegex(department.trim()),
                $options: "i"
            };
        }

        //Check if user wants to search by position
        if (position !== undefined) {
            filter.position = {
                $regex: escapeRegex(position.trim()),
                $options: "i"
            };
        }

        //Find employees based on the filter that we created
        const employees = await Employee.find(filter);

        //Return status code 200 even if there is no employee found
        //in this case employees will be an empty array
        return response.status(200).json({
            message: "Search completed successfully!",
            employees: employees
        });
    }

    //catch section
    catch (error) {
        next(error);
    }
};

//export section
module.exports = {
    createEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee,
    searchEmployees,
    checkEmployeeOwnership
};