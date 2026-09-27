# 🏠 Hostel Management System

A full-stack **Hostel Management System** built with **React, PHP, and MySQL** to manage students, hostels, rooms, applications, allocations, notices, and administrative operations.

## 🌐 Live Website

🔗 https://hostelportal.page.gd/

## ✨ Features

- 👨‍💼 Admin Dashboard
- 🎓 Student Dashboard
- 🏠 Hostel & Room Management
- 📝 Hostel Applications
- 🔑 Room Allocations
- 📢 Notice Management
- 🔐 Authentication & Role-Based Access
- 📊 Dashboard Statistics
- 📱 Responsive UI

## 🛠️ Tech Stack

- React
- JavaScript
- PHP
- MySQL
- Vite
- Axios
- XAMPP

## 📁 Project Structure

    hostel_management_system/
    ├── frontend/
    ├── backend/
    ├── database/
    │   └── schema.sql
    ├── .gitignore
    └── README.md

## 💻 Run Locally

### 1. Clone the Repository

    git clone https://github.com/NaveenKumarP21/Hostel_Management_System

    cd hostel-system

### 2. Start XAMPP

Open XAMPP and start:

- Apache
- MySQL

### 3. Copy Backend

Copy the `backend` folder to:

    C:\xampp\htdocs\hostel-system\

### 4. Create Database

Open:

    http://localhost/phpmyadmin/

Create a database named:

    hostel_db

Import:

    database/schema.sql

### 5. Configure Database

Inside:

    backend/config/

Copy:

    db.local.example.php

Rename it to:

    db.local.php

For default XAMPP MySQL:

    $DB_HOST = 'localhost';
    $DB_USER = 'root';
    $DB_PASS = '';
    $DB_NAME = 'hostel_db';

Do not commit `db.local.php` to GitHub.

### 6. Install Frontend

Open Command Prompt inside the `frontend` folder:

    npm install

### 7. Run the Project

    npm run dev

Open:

    http://localhost:5173/

Make sure Apache and MySQL are running in XAMPP.

## 🔒 Security

- Database credentials are excluded from GitHub.
- `db.local.php` must never be committed.
- Authentication uses sessions and role-based access control.
- Backend APIs use protected database operations.

## 👨‍💻 Author

**Naveen Kumar P**

## 🎯 Project Purpose

This project demonstrates full-stack web development using React, PHP, and MySQL, including authentication, CRUD operations, database management, and responsive UI development.