//Define multer for uploading employee profile pictures
const multer = require("multer");

//Define path for getting the file extension
const path = require("path");

//Define crypto for creating a unique file name
const crypto = require("crypto");

//Define fs for reading and deleting uploaded files
const fs = require("fs").promises;

//Define the storage for uploaded pictures
const storage = multer.diskStorage({

    //Define where we want to save the pictures
    destination: (request, file, callback) => {
        callback(null, path.join(__dirname, "../uploads"));
    },

    //Create a unique name for each uploaded picture
    //because two users may upload pictures with the same name
    filename: (request, file, callback) => {

        //Define allowed extensions based on file type
        const extensions = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp"
        };

        //Create a unique and safe file name
        const fileName = crypto.randomUUID() + extensions[file.mimetype];

        callback(null, fileName);
    }
});

//Define the file filter
const fileFilter = (request, file, callback) => {

    //Define allowed file types
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    //Check if the uploaded file type is allowed
    if (!allowedTypes.includes(file.mimetype)) {

        //Create an error for invalid file type
        const error = new Error("Only JPEG, PNG and WebP images are allowed!");

        error.code = "INVALID_FILE_TYPE";

        return callback(error);
    }

    //Accept the picture if the file type is allowed
    callback(null, true);
};

//Define the upload configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,

    //The maximum size of each picture should be 2MB
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    }
});

//Check the actual type of the uploaded picture
const validateImage = async (request, response, next) => {

    //If user did not upload any picture go to the next step
    if (!request.file) {
        return next();
    }

    //try section
    try {

        //Import fileTypeFromFile for checking the actual file type
        const { fileTypeFromFile } = await import("file-type");

        //Get the actual type of uploaded file
        const fileType = await fileTypeFromFile(request.file.path);

        //Define allowed image types
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        //Check if the uploaded file is actually an allowed picture
        if (!fileType ||
            !allowedTypes.includes(fileType.mime) ||
            fileType.mime !== request.file.mimetype) {

            //Delete the invalid file from uploads folder
            await fs.unlink(request.file.path);

            //Create an error for invalid picture
            const error = new Error("Invalid profile picture!");

            error.code = "INVALID_FILE_TYPE";

            return next(error);
        }

        //Go to the next middleware or controller
        next();
    }

    //catch section
    catch (error) {

        //Delete the uploaded file if something goes wrong
        await fs.unlink(request.file.path).catch(() => {});

        next(error);
    }
};

//Export section
module.exports = {
    upload,
    validateImage
};
