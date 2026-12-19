# ExpenseFlow – Personal Expense Management System

## 1. Project Overview

ExpenseFlow is a full-stack personal finance management application developed to help users manage their income, expenses, savings, and monthly budgets.

The application provides secure user authentication, expense tracking, smart budget planning, and financial reports through an interactive dashboard.

## 2. Project Objectives

- Manage personal income and expenses.
- Create and monitor monthly budgets.
- Track savings and financial goals.
- Allocate budgets based on spending categories.
- Manage unused budget amounts through settlements.
- View financial summaries and reports.
- Protect user information through authentication and data isolation.

## 3. Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Recharts

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- BCrypt Password Encryption

### Database
- MySQL
- XAMPP

### Development Tools
- Visual Studio Code
- Eclipse / Spring Tool Suite
- Postman
- Git and GitHub

## 4. Main Features

### 4.1 User Authentication
- User registration and login.
- JWT-based authentication.
- BCrypt password encryption.
- User-specific data access.

### 4.2 Income Management
- Add income records.
- View and manage income.
- Track monthly income.

### 4.3 Expense Management
- Record daily expenses.
- Categorize expenses.
- Monitor spending.

### 4.4 Smart Budget Planner
- Create monthly budgets.
- Use predefined budget allocation templates.
- Allocate amounts to spending categories.
- Monitor allocated and remaining balances.

### 4.5 Budget Settlement
Supports three settlement actions:

- **SAVINGS:** Transfer unused budget into savings.
- **REALLOCATE:** Transfer budget to another allocation.
- **LEAVE_UNALLOCATED:** Keep the amount unallocated.

### 4.6 Savings Management
- Track savings records.
- Monitor savings balances.
- Manage savings goals.

### 4.7 Reports and Dashboard
- View financial summaries.
- Analyze income and expenses.
- View category-wise spending.
- Monitor budget performance through charts.

## 5. Application Architecture

The application follows a three-layer architecture.

**Frontend:** React.js provides the user interface and communicates with the backend using Axios.

**Backend:** Spring Boot handles REST APIs, business logic, validation, authentication, and authorization.

**Database:** MySQL stores user accounts, income, expenses, budgets, allocations, savings, and settlements.

## 6. Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE expenseflow_db;
```

Configure the backend `application.properties` file:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/expenseflow_db
spring.datasource.username=root
spring.datasource.password=

spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
```

Configure the JWT secret separately. Never upload your actual JWT secret or database credentials to GitHub.

## 7. Installation and Execution

### Prerequisites
- Java 21
- Node.js and npm
- MySQL / XAMPP
- Maven (or included Maven wrapper)

### Step 1 – Start MySQL

Open XAMPP and start MySQL.

### Step 2 – Run the Backend

Open a terminal and navigate to the backend project directory:

```bash
cd E:\Expense_Tracker\backend\expenseflow\expenseflow
```

Run the Spring Boot application:

```bash
.\mvnw.cmd spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### Step 3 – Run the Frontend

Open another terminal:

```bash
cd E:\Expense_Tracker\expenseflow
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 8. Project Modules

1. Authentication
2. Dashboard
3. Income Management
4. Allocation Management
5. Expense Management
6. Smart Budget Planner
7. Budget Settlement
8. Savings Management
9. Financial Reports

## 9. Security

- JWT-based authentication.
- BCrypt password hashing.
- Stateless session management.
- Protected REST API endpoints.
- User-specific data isolation.
- Request validation.

## 10. Future Enhancements

- Excel and PDF report exports.
- Email notifications.
- Advanced financial analytics.
- Mobile-friendly enhancements.
- Cloud deployment.

## 11. Conclusion

ExpenseFlow provides an integrated solution for personal financial management. It combines income tracking, expense management, smart budget allocation, savings management, and financial reporting in one application.

The project demonstrates practical implementation of React.js, Java, Spring Boot, REST APIs, Spring Security, JWT, and MySQL.

---

**Project Name:** ExpenseFlow – Personal Expense Management System

**Project Type:** MCA Final-Year Project

**Frontend:** React.js

**Backend:** Java Spring Boot

**Database:** MySQL