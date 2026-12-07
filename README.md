# COMP3123 - Assignment 2

## Employee Management System

- Student Name: Kiana Sepasian
- Student ID: 101475855
- Course: COMP3123 - Full Stack Development I
- Semester: Fall 2026

## 1. About the Project

For this assignment, I used my backend from Assignment 1 and added some new features to it. I also created the frontend using React. The main idea of this project is to have a system that users can create an account, login and manage their employees. Each user has their own employees and they cannot access the employees of another user. I also added search by department and position, uploading profile pictures and Docker for running the project.

## 2. Technologies I Used

### Frontend

- React.js
- Vite
- React Bootstrap
- Bootstrap
- React Router DOM
- Axios
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Multer
- Helmet
- CORS
- Express Rate Limit

### Other Tools

- Docker
- Docker Compose
- Mongo Express
- Postman
- Git
- GitHub

## 3. Features

### User Authentication

- Create a new account
- Login with username or email
- Logout
- JWT authentication
- Protected pages
- Form validation
- Show error messages to the user
- Keep the user logged in using local storage

### Employee Management

- See the list of employees
- Add a new employee
- See employee details
- Edit employee information
- Delete an employee
- Show confirmation before deleting
- Upload and change profile picture
- Show a placeholder if employee does not have a picture

### Search

I added three options for searching employees:

- Search by department
- Search by position
- Search by both department and position

The search is happening in the backend. Also, the user does not need to enter the full department or position name. For example, searching for developer can also return Software Developer.

### User Data Isolation

Every employee has a user ID in the database. When a user is logged in, they can only see and manage their own employees. Even if the user has the ID of another user's employee, they cannot view, edit or delete that employee.

## 4. Project Structure

```text
101475855_comp3123_assignment2_reactjs/
|
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- logs/
|   |-- uploads/
|   |-- server.js
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- package.json
|   |-- Postman Collection
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- main.jsx
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- package.json
|
|-- docker-compose.yml
|-- .gitignore
|-- README.md
```

I separated the frontend and backend into two different folders to make the project more organized. The frontend is sending requests to the backend using Axios and the backend is connected to MongoDB.

## 5. Environment Variables

Before running the project, we need to create the environment files.

### Backend

Create a `.env` file inside the backend folder.

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/comp3123_assignment2
JWT_SECRET=replace_with_your_own_secure_secret
CORS_ORIGIN=http://localhost:5173
```

### Frontend

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_IMAGE_URL=http://localhost:3000
```

I also added `.env.example` files as an example for the environment variables. The actual `.env` files are not included in GitHub because they can have sensitive information.

## 6. How to Run with Docker

First, make sure Docker Desktop is running and the backend `.env` file is created. Open the terminal in the main project folder and run:

```bash
docker compose up --build -d
```

To check if all containers are running:

```bash
docker compose ps
```

For this project, I created four services in Docker Compose.

| Service | Port |
|---|---|
| Frontend | 5173 |
| Backend | 3000 |
| MongoDB | 27017 (Internal) |
| Mongo Express | 8081 |

### URLs

- Frontend: http://localhost:5173
- Backend Health Check: http://localhost:3000/health
- Mongo Express: http://localhost:8081

I used a Docker volume for MongoDB so the data will not be removed when the containers are stopped. I also mounted the uploads and logs folders to keep the pictures and log files. To stop the containers:

```bash
docker compose down
```

## 7. How to Run Without Docker

Make sure MongoDB is running and the environment files are created before starting the project.

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

After that, open this URL in the browser:

http://localhost:5173

## 8. API Endpoints

### User Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/user/signup | Create a new user |
| POST | /api/v1/user/login | Login and get token |

### Employee Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/emp/employees | Get all employees |
| POST | /api/v1/emp/employees | Add an employee |
| GET | /api/v1/emp/employees/:eid | Get employee by ID |
| PUT | /api/v1/emp/employees/:eid | Update employee |
| DELETE | /api/v1/emp/employees?eid=ID | Delete employee |
| GET | /api/v1/emp/employees/search | Search employees |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check if backend is running |

### Search Examples

Search by department:

```text
/api/v1/emp/employees/search?department=Engineering
```

Search by position:

```text
/api/v1/emp/employees/search?position=Developer
```

Search by both:

```text
/api/v1/emp/employees/search?department=Engineering&position=Developer
```

For accessing employee endpoints, we need to send the JWT token in the authorization header.

```text
Authorization: Bearer YOUR_TOKEN
```

## 9. Profile Picture

For uploading profile pictures, I used Multer in the backend and FormData in the frontend. The supported file types are:

- JPEG
- PNG
- WebP

The maximum file size is 2 MB. If the user selects a wrong file type or a file bigger than 2 MB, the application will show an error message. The pictures are saved in the uploads folder. In MongoDB, I only save the path of the picture and not the actual image. The user can also see a preview of the picture before submitting the form.

## 10. Security

For the security part of this project, I used:

- JWT authentication
- Bcrypt for hashing passwords
- Helmet
- CORS
- Rate limiting for login and signup
- Input validation
- File validation
- Protected routes
- Employee ownership validation
- Centralized error handling
- Environment variables

I used local storage for saving the token in the frontend. When the user logs out, the token will be removed from local storage. Also, if the token is expired or invalid and the backend returns 401 for a protected request, the user will be redirected to the login page.

## 11. Database

For this assignment, I used MongoDB.

The database name is:

```text
comp3123_assignment2
```

There are two main collections:

- users
- employees

The users collection is for saving user information and hashed passwords. The employees collection is for saving employee information, profile picture path and the ID of the user who owns the employee.

## 12. Logs and Health Check

I added two log files in the backend:

- logs/access.log
- logs/error.log

The access log is saving information about requests like the method, endpoint, status code and response time. The error log is for saving backend errors. I also added a health check endpoint:

```text
http://localhost:3000/health
```

Docker is using this endpoint to check if the backend is running.

## 13. Testing

### Postman Testing

I tested the backend using Postman before starting the frontend part. I created 24 requests for testing different parts of the backend.

| Test | Expected Status |
|---|---|
| Health Check | 200 |
| User Signup | 201 |
| User Login | 200 |
| Create Employee with Picture | 201 |
| Get All Employees | 200 |
| Get Employee by ID | 200 |
| Update Employee with Picture | 200 |
| Search by Department | 200 |
| Search by Position | 200 |
| Search by Department and Position | 200 |
| Search with No Results | 200 |
| Second User Signup | 201 |
| Second User Login | 200 |
| Get Employees as User B | 200 |
| Unauthorized Employee Access | 404 |
| Unauthorized Employee Update | 404 |
| Unauthorized Employee Delete | 404 |
| Search as User B | 200 |
| Invalid Token | 401 |
| Invalid File Type | 400 |
| File Size Limit | 400 |
| Delete Employee | 204 |
| Verify Employee Deletion | 404 |
| Rate Limiting | 429 |

The Postman collection is included in the backend folder.

```text
101475855_COMP3123_Assignment2_API.postman_collection.json
```

I removed the saved JWT tokens before adding the collection to GitHub. After importing the collection, run the signup and login requests to create users and get new tokens. The login requests will save the tokens automatically in the collection variables. For testing employee requests, first create an employee and replace the old employee ID with the new one. For testing picture upload, select a file from your own computer. For rate limiting, send multiple login requests until the backend returns status 429.

### Frontend Testing

After finishing the frontend, I tested:

- Signup and login
- Add employee
- View employee
- Edit employee
- Delete employee
- Search by department
- Search by position
- Search by both
- Upload and change picture
- Logout
- Protected routes

### Testing with Two Users

I created two different users and added different employees for each user. I logged in with the second user and checked if I can see the employees of the first user. I also tried to access the employee of the first user directly using the employee ID. The application did not allow the second user to access or edit that employee.

### Docker Testing

After finishing the backend and frontend, I created the Dockerfiles and Docker Compose file. I tested all four containers and checked if they are running. I also tested:

- Backend health check
- Frontend login page
- Creating a new account
- Login with the new account
- Getting employee list
- Mongo Express
- Backend logs

All four containers were running and the backend status was healthy.

## 14. Limitations and Future Improvements

For this assignment, I focused on running the project locally. Some improvements that can be done in the future:

- Deploy the application online
- Use cloud storage for profile pictures
- Use HTTP-only cookies instead of local storage for JWT
- Add more automated tests
- Improve the UI

Also, the Docker database is different from the previous local database, so the previous test data is not automatically available in the new Docker database.

## 15. Author

Kiana Sepasian

Student ID: 101475855

George Brown College

Computer Programming and Analysis

COMP3123 - Full Stack Development I
