# RateBridge – Store Rating Management System

**Discover. Rate. Trust.**

RateBridge is a full-stack web application that connects customers with stores through transparent ratings and feedback. It provides separate dashboards for administrators, normal users, and store owners.

## Features

### 1. System Administrator
- View total users, stores, and ratings.
- Create new users, administrators, and store owners.
- Register stores and assign store owners.
- View and manage registered user and store information.
- Search, filter, and sort users and stores.

### 2. Normal User
- Register and log in securely.
- View registered stores.
- Search stores by name and address.
- View overall store ratings.
- Submit ratings from 1 to 5.
- Update previously submitted ratings.
- Change password.

### 3. Store Owner
- Secure login.
- View registered stores associated with their account.
- View average store ratings.
- View users who submitted ratings.
- Change password.

## Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| API Communication | Axios, REST API |
| Authentication | JWT |
| Password Security | bcrypt |
| Development Tools | IntelliJ IDEA, Postman, pgAdmin |

## Project Structure

```text
RateBridge-Store-Rating-System/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── createAdmin.js
│   │   └── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── package-lock.json
│
└── .gitignore
```

## Database

The application uses PostgreSQL with three main tables:

- **users** – Stores user details, credentials, and roles.
- **stores** – Stores store information and assigned owners.
- **ratings** – Stores user ratings and associated stores.

Each user can submit one rating per store and update that rating later.

## Installation and Setup

### Prerequisites

Install the following:
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/anushkaj2004/RateBridge-Store-Rating-System.git
cd RateBridge-Store-Rating-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder with your own PostgreSQL configuration:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_private_jwt_secret
ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourAdmin@123
ADMIN_ADDRESS=Your Address
```

Create the database named `store_rating_db` in PostgreSQL and configure the required tables.

Start the backend:

```bash
node src/server.js
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Security

- Passwords are hashed using bcrypt.
- JWT-based authentication is implemented.
- Role-based authorization protects restricted routes.
- Environment variables are excluded from Git using `.gitignore`.

**Never upload your actual `.env` file or private credentials to GitHub.**

## Author

**Anushka Dinesh Jadhav**

GitHub: [anushkaj2004](https://github.com/anushkaj2004)

---

*RateBridge – Discover. Rate. Trust.*

## Screenshots

### Login Page
![RateBridge Login Page](screenshots/login.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Normal User Dashboard
![Normal User Dashboard](screenshots/user-dashboard.png)

### Store Owner Dashboard
![Store Owner Dashboard](screenshots/owner-dashboard.png)