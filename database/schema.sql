-- Hostel Room Allocation System - MySQL Schema


DROP TABLE IF EXISTS room_allocations;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS hostels;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS admins;

CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  usn VARCHAR(80) UNIQUE NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  gender ENUM('Male','Female') DEFAULT 'Male',
  college_name VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  year_sem VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  parent_name VARCHAR(150) NOT NULL,
  parent_contact VARCHAR(20) NOT NULL,
  hostel_preference VARCHAR(150) NULL,
  room_type_preference VARCHAR(50) NULL,
  profile_photo VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  room_allocated VARCHAR(30) DEFAULT 'Not Allocated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hostels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('Boys','Girls') DEFAULT 'Boys',
  total_floors INT DEFAULT 1,
  warden_name VARCHAR(150),
  warden_contact VARCHAR(20),
  address TEXT,
  hostel_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hostel_id INT NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  floor INT DEFAULT 1,
  room_type VARCHAR(50) DEFAULT 'Double',
  capacity INT DEFAULT 2,
  occupied INT DEFAULT 0,
  status ENUM('Vacant','Partial','Full') DEFAULT 'Vacant',
  room_image VARCHAR(255),
  FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  hostel_preference VARCHAR(150),
  preference_1 VARCHAR(150) NOT NULL,
  preference_2 VARCHAR(150),
  preference_3 VARCHAR(150),
  room_type_preference VARCHAR(50) NOT NULL,
  reason TEXT NOT NULL,
  status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE room_allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL UNIQUE,
  room_id INT NOT NULL,
  allocated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

CREATE TABLE notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default admin for a fresh install only (email: admin@gmail.com / password: Admin@123).
-- The first successful login automatically upgrades this to a bcrypt hash
-- (see backend/api/login.php). Change this password immediately after
-- first login on any real deployment.
INSERT INTO admins (name,email,password) VALUES
('Naveen Kumar','admin@gmail.com','Admin@123');

-- Sample hostels
INSERT INTO hostels (name,type,total_floors,warden_name,warden_contact,address) VALUES
('Scholars Nest Boys Hostel','Boys',4,'Mr. Ramesh','9876543210','Campus Block A'),
('Scholars Nest Girls Hostel','Girls',3,'Mrs. Latha','9876543211','Campus Block B');

-- Sample rooms
INSERT INTO rooms (hostel_id,room_number,floor,room_type,capacity,occupied,status) VALUES
(1,'101',1,'Double',2,0,'Vacant'),
(1,'102',1,'Triple',3,0,'Vacant'),
(1,'201',2,'Single',1,0,'Vacant'),
(2,'101',1,'Double',2,0,'Vacant'),
(2,'102',1,'Single',1,0,'Vacant');

INSERT INTO notices (title,message) VALUES
('Welcome','Welcome to the hostel management system.');
