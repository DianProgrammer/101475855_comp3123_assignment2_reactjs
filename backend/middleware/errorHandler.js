
 //Define Error Logger - path : ./errorLogger
const logError = require("./errorLogger")

//Define the Centralized Error Handler
const errorHandler = (error, request, response, next) => {

    //Define the status code base on the error type
    let statusCode = 500

    //Check if the error is related to uploading a picture
    if (error.name === "MulterError" ||
        error.code === "INVALID_FILE_TYPE") {
        statusCode = 400
    }

    //if statement : check if the request JSON format is invalid
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        statusCode = 400
    }

    //if statement : Check if the error is validation error or cast error
    if (error.name === "ValidationError" || error.name === "CastError") {
        statusCode = 400
    }

    //if statement : check the error code : 11000
    if (error.code === 11000) {
        statusCode = 409
    }

    //Log the error without sensitive information
    logError(request, error.name || "ServerError", statusCode)

    //Check if the uploaded picture is larger than 2MB
    if (error.code === "LIMIT_FILE_SIZE") {
        return response.status(400).json({
            message: "Profile picture must be 2MB or smaller!"
        })
    }

    //Check if the uploaded file type is not allowed
    if (error.code === "INVALID_FILE_TYPE") {
        return response.status(400).json({
            message: "Only JPEG, PNG and WebP images are allowed!"
        })
    }

    //Handle other errors related to uploading pictures
    if (error.name === "MulterError") {
        return response.status(400).json({
            message: "Invalid file upload!"
        })
    }

    //if statement : check if the request JSON format is invalid
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        //return status code (400)
        return response.status(400).json({
            //show the message content
            message: "Invalid JSON format!"
        })
    }

    //if statement : check the error is Mongoose db Validation error
    if (error.name === "ValidationError") {
        //return the status code (400)
        return response.status(400).json({
            //show the message content
            message: "Validation failed!",
            //show the exact error message
            error: error.message
        })
    }

    //if statement : check the error is Mongoose Cast Error
    if (error.name === "CastError") {
        //return the status code (400)
        return response.status(400).json({
            //show the message content
            message: "Invalid field value!"
        })
    }

    //if statement : check the error is duplicate key
    if (error.code === 11000) {
        //return the status code (409)
        return response.status(409).json({
            //show the message content
            message: "Duplicate value already exists!"
        })
    }

    //Log unexpected errors on the server
    console.error("Server error: ", error)

    //return the status code (500)
    return response.status(500).json({
        //show the message error
        message: "Internal Server error"
    })
}

//export section
module.exports = errorHandler
