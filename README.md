# Helpdesk Ticketing System

A full-stack Helpdesk Ticketing System developed using the **MERN stack (MongoDB, Express.js, React.js, and Node.js)**. The application provides a platform where users can raise support tickets, track their progress, and communicate with support agents. Administrators can manage users, tickets, and assignments.

## Features

### 1. Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.

### 2. Ticket Management
- Create support tickets.
- View personal tickets.
- View all tickets.
- View assigned tickets.
- View individual ticket details.
- Update ticket status.
- Assign tickets to agents.
- Accept assigned tickets.
- Add comments to tickets.

### 3. Dashboards and Management
- Admin dashboard.
- Agent dashboard.
- Ticket statistics.
- User management.
- Reports.
- Profile management.

### 4. User Roles

| Role | Responsibilities |
|---|---|
| User | Create support tickets and track their progress. |
| Agent | Manage assigned tickets and update their status. |
| Admin | Manage users, tickets, and ticket assignments. |

## Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB | Database |
| Express.js | Backend API development |
| React.js | Frontend user interface |
| Node.js | Backend runtime |
| Vite | Frontend development and build tool |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Axios | Frontend and backend communication |
| CSS | User interface styling |

## Project Architecture

The application follows a **client-server architecture** with separate frontend and backend directories.

```text
helpdesk-system1/
│
├── client/                         # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   │
│   └── src/
│       ├── App.jsx                 # Root component and routes
│       ├── main.jsx                # Application entry point
│       │
│       ├── components/             # Reusable UI components
│       │   ├── Badges.jsx
│       │   ├── Layout.jsx
│       │   ├── StatCard.jsx
│       │   ├── TicketList.jsx
│       │   └── TicketTable.jsx
│       │
│       ├── pages/                  # Application pages
│       │   ├── AdminDashboard.jsx
│       │   ├── AgentDashboard.jsx
│       │   ├── AllTickets.jsx
│       │   ├── AssignedTickets.jsx
│       │   ├── CreateTicket.jsx
│       │   ├── Login.jsx
│       │   ├── ManageUsers.jsx
│       │   ├── MyTickets.jsx
│       │   ├── Profile.jsx
│       │   ├── Register.jsx
│       │   ├── Reports.jsx
│       │   └── TicketDetails.jsx
│       │
│       ├── services/
│       │   └── api.js              # Axios API configuration
│       │
│       ├── styles/
│       │   ├── app.css
│       │   └── auth.css
│       │
│       └── utils/
│           └── auth.js             # Authentication helpers
│
├── server/                         # Express backend
│   ├── package.json
│   │
│   └── src/
│       ├── app.js                  # Express application setup
│       ├── server.js               # Server startup
│       │
│       ├── config/
│       │   └── db.js               # Database connection
│       │
│       ├── models/                 # Mongoose schemas
│       │   ├── Counter.js
│       │   ├── Ticket.js
│       │   └── User.js
│       │
│       ├── routes/                 # API route definitions
│       ├── controllers/             # Application business logic
│       └── middleware/              # Authentication and authorization
│
├── documentation/                  # Code0 activity reports
│   ├── ACTIVITY_1_ARCHITECTURE.md
│   ├── ACTIVITY_2_AUTHENTICATION.md
│   └── ACTIVITY_3_API_ANALYSIS.md
│
├── screenshots/                    # Application screenshots
│
└── README.md
```

## Application Architecture and Workflow

The application uses a client-server architecture.

1. The user interacts with the React frontend.
2. React Router manages navigation between application pages.
3. Axios sends HTTP requests to the Express backend.
4. Express routes handle incoming API requests.
5. Middleware handles authentication and authorization.
6. Controllers execute the application business logic.
7. Mongoose models interact with MongoDB.
8. The backend sends responses to the frontend.

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/tanmaypatil0001/helpdesk-system1.git
cd helpdesk-system1
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the example values with your actual configuration. Use the exact environment variable names expected by your backend code.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 4. Start the Backend

Run the backend development command defined in `server/package.json`.

```bash
npm run dev
```

If your project uses a different script, use the corresponding command from your `package.json`.

### 5. Install Frontend Dependencies

Open another terminal and navigate to the client directory.

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local development URL displayed in the terminal by Vite.

## API Overview

The backend provides REST APIs for authentication, user management, and ticket operations.

| HTTP Method | Operation |
|---|---|
| POST | Create a ticket |
| GET | Retrieve tickets |
| GET | Retrieve personal tickets |
| GET | Retrieve assigned tickets |
| GET | Retrieve ticket details |
| PUT | Update ticket status |
| PUT | Assign tickets |
| PUT | Accept assigned tickets |
| POST | Add ticket comments |

Authentication and role-based permissions apply to protected endpoints. Refer to the backend route files for the exact endpoint paths and request requirements.

## Testing and Debugging

The application can be tested using **Postman** and manual frontend testing.

Important workflows to verify:

- User registration and login.
- JWT authentication and protected routes.
- Ticket creation and retrieval.
- Ticket assignment.
- Ticket status updates.
- Adding comments.
- User roles and permissions.
- Invalid input handling.
- Unauthorized access handling.

Any known bugs or incomplete functionality should be documented before submission.

## Screenshots and Demonstration

Application screenshots are stored in the `screenshots/` directory.

### Login Page

![Login Page](screenshots/login.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Agent Dashboard

![Agent Dashboard](screenshots/agent-dashboard.png)

### Create Ticket

![Create Ticket](screenshots/create-ticket.png)

### My Tickets

![My Tickets](screenshots/my-tickets.png)

### Ticket Details

![Ticket Details](screenshots/ticket-details.png)

**Live Demo:** Add your deployed application URL here, if available.

## AI Development Experience – Code0

During the development process, I used the **Code0 VS Code Extension** to assist with understanding the project architecture, reviewing authentication, and analyzing backend APIs.

### Code0 Development Activities

| Activity | Description |
|---|---|
| Activity 1 – Architecture Analysis | Used Code0 to analyze the frontend and backend structure, React components, Express routes, controllers, and database models. |
| Activity 2 – Authentication Review | Used Code0 to review registration, login, password hashing, JWT authentication, and role-based access control. |
| Activity 3 – Ticket API Analysis | Used Code0 to analyze ticket API operations, HTTP methods, validation, permissions, and error handling. |

### Independent Verification

I reviewed the relevant source code to understand the implementation and the interaction between the frontend, backend, authentication system, and database.

I also used application testing and API requests to verify the functionality I tested.

Detailed Code0 activity reports are available in the `documentation/` directory.

## Future Improvements

- Add automated testing for frontend and backend functionality.
- Improve API documentation.
- Add pagination and advanced ticket filtering.
- Improve application monitoring and error logging.

## Developer

**Tanmay Patil**

Computer Engineering Student

**GitHub:** [tanmaypatil0001](https://github.com/tanmaypatil0001)

**Project Repository:** [Helpdesk Ticketing System](https://github.com/tanmaypatil0001/helpdesk-system1)

---

**Developed as part of the Frigga Cloud Labs – Software Developer Intern Technical Assessment.**