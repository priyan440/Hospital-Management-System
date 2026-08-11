# 🏥 Hospital Management System (HMS)

A modern, full-stack **Hospital Management System (HMS)** designed to digitally manage and streamline hospital operations. The system provides role-based access for administrators, doctors, nurses, receptionists, and patients, allowing each user to access the modules relevant to their responsibilities.

---

## 📌 Project Overview

The Hospital Management System aims to replace manual hospital processes with a centralized digital platform.

It helps hospitals efficiently manage:

* 👨‍⚕️ Doctors
* 🧑‍🤝‍🧑 Patients
* 👩‍⚕️ Nurses
* 📅 Appointments
* 🏥 Departments
* 💊 Prescriptions
* 📋 Medical Records
* 💰 Billing
* 🔐 User Authentication
* 📊 Hospital Analytics

The application provides separate dashboards and permissions based on the user's role.

---

## 🎯 Objectives

* Digitize hospital management processes.
* Reduce paperwork and manual data entry.
* Provide secure role-based access.
* Maintain centralized patient and medical information.
* Simplify appointment scheduling.
* Improve communication between hospital staff and patients.
* Provide administrators with real-time hospital insights.

---

## 👥 User Roles

### 🔑 Admin

* Manage doctors, nurses, patients, and staff.
* Manage hospital departments.
* Monitor appointments.
* View billing and hospital statistics.
* Manage system users and permissions.

### 👨‍⚕️ Doctor

* View assigned patients.
* Access patient medical history.
* Manage appointments.
* Add diagnosis and prescriptions.
* Update medical records.

### 👩‍⚕️ Nurse

* View assigned patients.
* Monitor patient information.
* Update basic patient care details.
* Manage assigned tasks.

### 🧑‍💼 Receptionist

* Register new patients.
* Generate patient IDs.
* Schedule appointments.
* Manage patient information.
* Handle billing-related activities.

### 🧑‍🤝‍🧑 Patient

* View personal profile.
* View appointments.
* View medical records.
* View prescriptions.
* View billing information.
* Track upcoming appointments.

---

## 🆔 Unique ID Generation

The system automatically generates unique IDs for users based on their roles.

| Role         | Example ID |
| ------------ | ---------- |
| Doctor       | `D101`     |
| Patient      | `P101`     |
| Nurse        | `N101`     |
| Receptionist | `R101`     |

These IDs can be used during login along with the user's password.

---

## 🚀 Key Features

### 🔐 Authentication & Authorization

* Secure login system.
* Role-based authentication.
* Unique user ID generation.
* Password-based authentication.
* Access control for different modules.

### 👨‍⚕️ Doctor Management

* Add and manage doctors.
* Department assignment.
* Doctor availability.
* Appointment management.
* Patient consultation records.

### 🧑‍🤝‍🧑 Patient Management

* Patient registration.
* Automatic patient ID generation.
* Personal information management.
* Medical history.
* Prescription records.

### 📅 Appointment Management

* Book appointments.
* View upcoming appointments.
* Reschedule appointments.
* Cancel appointments.
* Track appointment status.

### 💊 Prescription Management

Doctors can create prescriptions containing:

* Medicine name
* Dosage
* Frequency
* Duration
* Instructions

### 📋 Medical Records

Store and manage:

* Diagnosis
* Symptoms
* Treatment details
* Previous medical history
* Doctor notes
* Prescriptions

### 💰 Billing

Manage:

* Consultation charges
* Treatment charges
* Laboratory charges
* Pharmacy charges
* Other hospital expenses

### 📊 Dashboard & Analytics

The dashboard provides an overview of:

* Total patients
* Total doctors
* Appointments
* Departments
* Revenue
* Pending activities

---

## 🛠️ Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* React.js

### Backend

* Python
* Django
* Django REST Framework

### Database

* MySQL / PostgreSQL

### Development Tools

* Visual Studio Code
* Git
* GitHub
* Postman / Thunder Client

---

## 🏗️ System Architecture

```text
                ┌─────────────────────┐
                │      Frontend       │
                │ React / HTML / CSS  │
                │    JavaScript       │
                └──────────┬──────────┘
                           │
                           ▼
                ┌─────────────────────┐
                │      REST API       │
                │       Django        │
                │ Django REST API     │
                └──────────┬──────────┘
                           │
                           ▼
                ┌─────────────────────┐
                │      Database       │
                │   MySQL/PostgreSQL  │
                └─────────────────────┘
```

---

## 📂 Project Structure

```text
Hospital-Management-System/
│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   └── App.js
│
├── backend/
│   ├── manage.py
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   └── serializers.py
│
├── database/
│   └── database configuration
│
├── README.md
└── requirements.txt
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/hospital-management-system.git
```

### 2. Navigate to the Project

```bash
cd hospital-management-system
```

### 3. Create Virtual Environment

```bash
python -m venv venv
```

### 4. Activate Virtual Environment

**Windows:**

```bash
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 7. Start the Django Server

```bash
python manage.py runserver
```

Open:

```text
http://127.0.0.1:8000/
```

---

## 🔄 Application Workflow

```text
User
  │
  ▼
Login
  │
  ▼
Role Verification
  │
  ├── Admin ──────────► Admin Dashboard
  │
  ├── Doctor ─────────► Doctor Dashboard
  │
  ├── Nurse ──────────► Nurse Dashboard
  │
  ├── Receptionist ───► Reception Dashboard
  │
  └── Patient ────────► Patient Dashboard
                              │
                              ▼
                    Access Relevant Modules
```

---

## 🔒 Security

The system focuses on secure handling of hospital information through:

* Role-based access control
* User authentication
* Input validation
* Password protection
* Restricted module access
* Database-level data management

---

## 🔮 Future Enhancements

* 🤖 AI-based disease prediction
* 🩺 AI-assisted diagnosis support
* 📱 Mobile application
* 🔔 SMS and email notifications
* 💳 Online payment integration
* 🧪 Laboratory management
* 💊 Pharmacy management
* 🚑 Emergency management
* 📈 Advanced hospital analytics
* 🗺️ Hospital location and navigation
* 📄 Digital medical report generation
* 🧠 AI-powered patient risk prediction

---

## 📸 Screenshots

### 🔐 Login Page

*Add your login page screenshot here.*

### 📊 Admin Dashboard

*Add your admin dashboard screenshot here.*

### 👨‍⚕️ Doctor Dashboard

*Add your doctor dashboard screenshot here.*

### 🧑‍🤝‍🧑 Patient Dashboard

*Add your patient dashboard screenshot here.*

---

## 👨‍💻 Developer

**Shanmugapriyan P**

Computer Science & Engineering
National Engineering College

---

## ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

---

## 📜 License

This project is developed for **educational and academic purposes**.
