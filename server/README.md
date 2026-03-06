ShopEZ – Stock Trading Simulation Platform

ShopEZ is a MERN Stack-based stock trading simulation platform that allows users to experience stock trading in a virtual environment. Users can buy and sell stocks, monitor their portfolio performance, and track transaction history.

The system also includes an Admin Dashboard that allows administrators to manage stock listings and monitor platform activity.

Key Platform Features

• Simulated stock buying and selling
• Real-time portfolio tracking
• Transaction history management
• Admin panel for stock management
• Secure authentication and authorization
• RESTful API backend architecture

🏗 Backend Architecture

The backend of ShopEZ is designed using a modular and scalable architecture, ensuring maintainability and easy feature expansion. The main components include:

• Models
• Controllers
• Routes
• Middleware
• Configuration Layer
• Logging System
• Security Implementation
• API Documentation

📦 Models

Models define the structure of database collections using Mongoose schemas. Each model represents a MongoDB collection and handles database interactions.

Main Models

User Model

• Stores user details such as:

  • Name
  • Email
  • Password (hashed)
  • Role (User/Admin)
  • Account Balance

Stock Model

• Stores stock market information including:

  • Stock Symbol
  • Company Name
  • Current Stock Price

Trade Model

• Records all user trading activities including:

  • Buy transactions
  • Sell transactions
  • Quantity traded
  • Trade timestamps

These models enable efficient CRUD operations with MongoDB.

⚙ Controllers

Controllers implement the core business logic of the application. They process incoming requests, interact with database models, and return appropriate responses.

🔐 Auth Controller

Responsible for user authentication.

• Handles user registration
• Handles user login
• Generates JWT tokens after successful authentication

📈 Stock Controller

Manages all stock-related operations.

• Create new stocks
• Retrieve stock data
• Update stock prices
• Delete stock records
• Accessible only by Admin users

💹 Trade Controller

Handles trading operations within the platform.

• Executes buy stock transactions
• Executes sell stock transactions
• Validates user balance before buying
• Validates stock availability
• Records all trade activities

📊 Portfolio Controller

Provides information about the user’s investment portfolio.

• Calculates total holdings
• Aggregates trade history
• Determines current portfolio value

📉 Dashboard Controller

Provides overall system statistics.

• Total number of available stocks
• User portfolio value
• Account balance information
• Trading activity summaries

🌐 Routes (API Endpoints)

Routes define the RESTful API endpoints used to communicate with the backend.

Each route connects a specific HTTP request to a controller function.

🔐 Authentication Routes

• POST /api/auth/register – Register new user
• POST /api/auth/login – Login existing user

📈 Stock Routes

• GET /api/stocks – Get all stocks
• GET /api/stocks/:id – Get specific stock
• POST /api/stocks – Add new stock (Admin)
• PUT /api/stocks/:id – Update stock (Admin)
• DELETE /api/stocks/:id – Delete stock (Admin)

💹 Trade Routes

• POST /api/trade/buy – Buy stock
• POST /api/trade/sell – Sell stock
• GET /api/trade/history – View trade history

📊 Portfolio Route

• GET /api/portfolio – Get portfolio details

📉 Dashboard Route

• GET /api/dashboard – Get dashboard statistics

🛡 Middleware

Middleware handles cross-cutting concerns such as authentication, authorization, and error handling.

Authentication Middleware

• Verifies JWT tokens
• Protects secured routes
• Identifies authenticated users

Admin Middleware

• Restricts certain operations to Admin users only
• Used for stock management APIs

Error Handling Middleware

• Provides centralized error handling
• Returns structured error responses

⚙ Configuration Layer

The configuration layer manages external dependencies and application settings.

Database Configuration

• Connects the application to MongoDB using Mongoose

Environment Variables

• Sensitive information stored securely in .env files
• Examples include:

Database URI

JWT Secret

Server Port

Swagger Configuration

• Generates interactive API documentation

📜 Logging System

The backend uses Morgan for logging HTTP requests.

This helps developers monitor application behavior and debug issues.

Example Log Output

POST /api/auth/login 200 120ms
GET /api/stocks 200 30ms

🔒 Security Implementation

ShopEZ implements multiple security measures to ensure safe operation.

• Password hashing using bcrypt
• Token-based authentication using JWT
• Secure protected routes
• Role-based authorization for admin users
• Sensitive configuration stored in .env files

📚 API Documentation

The platform integrates Swagger for API documentation.

Developers can interactively explore and test endpoints through Swagger UI.

Documentation URL

http://localhost:5000/api-docs

Benefits of Swagger

• Easy API testing
• Clear request and response formats
• Improved developer productivity

🚀 Scalability Considerations

The backend architecture is designed to support future growth and feature expansion.

Scalability Features

• Separation of business logic and routing
• Modular folder structure for maintainability
• Reusable middleware components
• RESTful API design principles
• Flexible database schema design

Future Enhancements

• Real-time stock price updates
• Advanced analytics dashboards
• Additional user roles and permissions