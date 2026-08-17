# Student Assignment Portal (College Project)

A complete full-stack web application for college student assignment submissions and faculty management with **Python Flask** and **MongoDB**.

---

## 🛠️ Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (Responsive, clean academic UI)
- **Backend**: Python 3, Flask framework
- **Database**: MongoDB (Collections: `students`, `assignments`, `submissions`)
- **File Storage**: Local `uploads/` directory with secure file naming

---

## 📋 Features

### Student Features
1. **Student Registration**: Full Name, Roll Number, College Name, Department, Email, Password.
2. **Student Login**: Email & Password authentication.
3. **Student Dashboard**: Real-time view of all available assignments, subjects, due dates, and individual submission statuses.
4. **Assignment Submission**: Upload files (`.pdf`, `.doc`, `.docx`, `.ppt`, `.pptx`), add submission notes, and receive instant confirmation.

### Faculty Features
1. **Faculty Dashboard**: Overview statistics (Total Students, Assignments, Submissions).
2. **Student Directory**: List of all registered students with roll numbers, departments, and emails.
3. **Submission Tracking Table**: Live table showing:
   - Roll No | Student Name | Email | Assignment | Status | Submitted Date | File Link
4. **Instant Search & Filter**: Search submissions by student name or roll number.

---

## 🚀 Setup & Execution Guide

### 1. Prerequisites
- Python 3.8 or higher installed on your computer.
- MongoDB installed locally OR a free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster.

### 2. Clone or Extract the Project
```bash
cd student-assignment-portal
```

### 3. Create a Virtual Environment (Recommended)
```bash
# On Windows:
python -m venv venv
venv\Scripts\activate

# On macOS/Linux:
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Edit `.env` if using MongoDB Atlas, or keep default for local MongoDB (`mongodb://localhost:27017/student_portal`).

### 6. Run the Application
```bash
python app.py
```
Open your browser and navigate to: **`http://localhost:5000`**

---

## 🔑 Demo Credentials
- **Student Demo**: Register any student in `/register` or use:
  - Email: `rahul.sharma@college.edu`
  - Password: `password123`
- **Faculty Demo**:
  - Email: `faculty@college.edu`
  - Password: `faculty123`
  - (Select "Faculty / Teacher" role on login page)

---

## 📁 MongoDB Collections Schema

### `students`
```json
{
  "_id": ObjectId("..."),
  "full_name": "Rahul Sharma",
  "roll_number": "21CS045",
  "college_name": "National Institute of Technology",
  "department": "Computer Science & Engineering",
  "email": "rahul.sharma@college.edu",
  "password": "hashed_password",
  "registered_at": "2026-08-01 10:30 AM"
}
```

### `assignments`
```json
{
  "_id": ObjectId("..."),
  "title": "Database Normalization & BCNF Case Study",
  "subject": "Database Management Systems",
  "department": "Computer Science & Engineering",
  "description": "Decompose unnormalized records into 3NF and BCNF.",
  "due_date": "2026-08-25",
  "max_marks": 25,
  "created_at": "2026-08-10"
}
```

### `submissions`
```json
{
  "_id": ObjectId("..."),
  "student_id": "std_01",
  "student_name": "Rahul Sharma",
  "roll_number": "21CS045",
  "assignment_id": "asg_01",
  "assignment_title": "Database Normalization & BCNF Case Study",
  "file_name": "Rahul_21CS045_DBMS_Assignment.pdf",
  "file_path": "/uploads/21CS045_20260815_sample.pdf",
  "submission_date": "2026-08-15 04:30 PM",
  "submission_status": "Submitted",
  "notes": "Included functional dependency diagrams."
}
```
