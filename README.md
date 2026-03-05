# Automated Vulnerability Scanning and Risk Assessment Tool

## 🛡️ Project Overview
This project is an industrial-grade **SOC (Security Operations Center)** style tool designed for enterprise IT systems. It automates the process of network scanning, service discovery, and security risk assessment using the industry-standard **Nmap** engine.

### Key Features
- **Real-time Nmap Integration:** Performs service and version detection scans.
- **Smart Risk Assessment:** Automatically classifies vulnerabilities into **Low, Medium, High, and Critical** based on industrial security rules.
- **SOC Dashboard:** A premium, dark-themed dashboard for monitoring scan histories and risk distribution.
- **Intelligence Recommendations:** Provides actionable mitigation steps for detected vulnerabilities.
- **Exportable Reports:** Generates professional PDF security audit reports.
- **Demo-Safe Simulation:** Includes a fallback simulation mode for environments where Nmap is not installed.

---

## 🚀 Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (Mongoose ODM).
- **Security Logic:** Nmap (Network Mapper), Child Process execution.
- **Authentication:** JSON Web Tokens (JWT) with Secure Password Hashing (BcryptJS).

---

## 🛠️ Setup Instructions

### Prerequisites
- Node.js installed.
- MongoDB installed and running.
- (Optional) Nmap installed on the system PATH for live scanning.

### 1. Backend Setup
```bash
cd backend
npm install
node seeder.js  # To create initial admin credentials
npm run dev
```
**Admin Credentials:**
- **Email:** `admin@scanner.com`
- **Password:** `admin123`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 📂 Project Structure
- **/backend**: Express server, JWT Auth, Nmap logic, and MongoDB schemas.
- **/frontend**: React components, SOC Dashboard UI, and PDF generation logic.

---

## 🛡️ Risk Assessment Logic
The tool uses a **Rule-Based Engine** to calculate risk:
- **Port 21, 23, 3389 (FTP/Telnet/RDP):** CRITICAL Risk (Clear-text or highly exploitable).
- **Port 445, 139 (SMB/RPC):** HIGH Risk (Internal infrastructure exposed).
- **Port 80, 3306 (HTTP/MySQL):** MEDIUM Risk (Unencrypted web/data traffic).
- **Port 443 (HTTPS):** LOW Risk (Encrypted and secure).

---

## 📝 Future Scopes
1. **AI Integration:** Predicting vulnerability trends using machine learning.
2. **SIEM Connectors:** Sending logs to tools like Splunk or ELK.
3. **Continuous Monitoring:** Scheduled scans for critical servers.

---
**Author:** Final Year Project - Enterprise Security Tools.
