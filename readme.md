# User Manager

A secure REST API for user management built with Node.js and TypeScript. This application provides token-based authentication and role-based access control for managing user data.

## Overview

User Manager is a backend API service that handles user authentication and user data management. It implements a session token-based authentication system with granular access rights (CREATE, READ, UPDATE, DELETE) to protect API endpoints.

## Features

- Token-based authentication system
- Session token management with expiration
- Role-based access control (RBAC)
- User CRUD operations
- User search by ID or name
- Embedded database using NeDB
- CORS support for cross-origin requests
- TypeScript for type safety

## Technologies

- Node.js
- TypeScript
- NeDB (NoSQL embedded database)
- HTTP Server (Node.js built-in)

## Project Structure

```
user-manager/
├── src/
│   ├── Authorization/          # Authentication and authorization logic
│   │   ├── Authorizer.ts       # Token generation and validation
│   │   ├── SessionTokenDBAccess.ts
│   │   └── UserCredentialsDBAccess.ts
│   ├── Server/                 # HTTP server and request handlers
│   │   ├── Server.ts           # Main server setup
│   │   ├── BaseRequestHandler.ts
│   │   ├── LoginHandler.ts     # Login endpoint handler
│   │   ├── UsersHandler.ts     # Users endpoint handler
│   │   ├── Model.ts            # Server-specific models
│   │   └── Utils.ts            # Utility functions
│   ├── Shared/                 # Shared models and types
│   │   └── Model.ts            # Common interfaces and enums
│   ├── User/                   # User data access layer
│   │   └── UsersDBAccess.ts
│   └── Launcher.ts             # Application entry point
├── doc/
│   └── Api-documentation.yaml  # OpenAPI specification
├── test/
│   └── DbTest.ts
├── request.http                # HTTP request examples
├── package.json
└── tsconfig.json
```

## Installation

1. Clone the repository:
```bash
git clone https://github.com/kbbushman/user-manager.git
cd user-manager
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Starting the Server

Start the development server:
```bash
npm start
```

The server will start on port 4000. You should see:
```
App started...
Server listening on port 4000
```

### API Endpoints

#### Authentication

**POST /login**
- Authenticates a user and returns a session token
- Request Body:
```json
{
  "username": "user1",
  "password": "1234"
}
```
- Response (201 Created):
```json
{
  "tokenId": "generated_token_id",
  "username": "user1",
  "valid": true,
  "expirationTime": "2024-01-01T12:00:00.000Z",
  "accessRights": [0, 1, 2, 3]
}
```
- Response (404 Not Found): Invalid username and/or password

#### User Management

All user endpoints require authentication via the `Authorization` header with a valid session token.

**GET /users?id={userId}**
- Retrieves a user by ID
- Headers: `Authorization: {tokenId}`
- Response (200 OK): User object
- Response (401 Unauthorized): Missing or invalid authentication
- Response (404 Not Found): User not found

**GET /users?name={name}**
- Retrieves users matching the name (supports partial matching)
- Headers: `Authorization: {tokenId}`
- Response (200 OK): Array of user objects
- Response (401 Unauthorized): Missing or invalid authentication

**PUT /users**
- Creates a new user
- Headers: 
  - `Authorization: {tokenId}`
  - `Content-Type: application/json`
- Request Body:
```json
{
  "name": "John Doe",
  "age": 33,
  "email": "jdoe@gmail.com",
  "workingPosition": 3
}
```
- Response (201 Created): User created message
- Response (401 Unauthorized): Missing or invalid credentials
- Response (400 Bad Request): Invalid request data

**DELETE /users?id={userId}**
- Deletes a user by ID
- Headers: `Authorization: {tokenId}`
- Response (200 OK): User deleted message
- Response (401 Unauthorized): Missing or invalid credentials
- Response (404 Not Found): User not found

### Access Rights

The system supports four access rights:
- CREATE (0): Permission to create new users
- READ (1): Permission to read user data
- UPDATE (2): Permission to update user data
- DELETE (3): Permission to delete users

Session tokens include an array of access rights that determine which operations a user can perform.

### Working Positions

Users can have the following working positions:
- JUNIOR (0)
- PROGRAMMER (1)
- ENGINEER (2)
- EXPERT (3)
- MANAGER (4)

### Session Tokens

- Tokens are valid for 1 hour (60 minutes) from generation
- Tokens must be included in the `Authorization` header for protected endpoints
- Expired or invalid tokens will result in 401 Unauthorized responses

## Example Requests

See `request.http` for example HTTP requests. You can use tools like REST Client (VS Code extension) or Postman to test the API.

Example login request:
```http
POST http://localhost:4000/login
Content-Type: application/json

{
  "username": "user1",
  "password": "1234"
}
```

Example authenticated request:
```http
GET http://localhost:4000/users?id=2804yshjd
Authorization: 9x753iqkwg
```

## Database

The application uses NeDB, an embedded NoSQL database. Database files are stored in the `database/` directory:
- `Users.db` - User data
- Session tokens and user credentials are also stored in NeDB databases

## Development

### TypeScript Configuration

The project uses strict TypeScript settings:
- Strict null checks enabled
- Strict mode enabled
- Source files in `src/`
- Compiled output in `dist/`

### Testing

Run database tests:
```bash
npm test
```

## API Documentation

Full API documentation is available in OpenAPI 3.0 format at `doc/Api-documentation.yaml`. You can view it using tools like Swagger UI or Redoc.

## Error Handling

The API returns standard HTTP status codes:
- 200 OK: Successful request
- 201 Created: Resource created successfully
- 400 Bad Request: Invalid request data
- 401 Unauthorized: Missing or invalid authentication
- 404 Not Found: Resource not found

## CORS

The server is configured to allow cross-origin requests from any origin. CORS headers are automatically added to all responses.

## License

ISC

## Author

Kenneth Bushman

## Repository

https://github.com/kbbushman/user-manager
