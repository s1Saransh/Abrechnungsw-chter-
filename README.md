# 🔍 Abrechnungswächter

**AI-Powered German Bill Auditing System** | *Hausgeld, Heizkosten, Energie & Nebenkosten*

![Node.js](https://img.shields.io/badge/Node.js-18.x-green?logo=node.js)
![React](https://img.shields.io/badge/React-18.x-blue?logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)
![Gemini AI](https://img.shields.io/badge/Gemini-1.5_Flash-orange?logo=google)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Endpoints](#-api-endpoints)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Team](#-team)
- [License](#-license)

---

## 🎯 Overview

**Abrechnungswächter** (German for "Bill Watchdog") is an intelligent web application that analyzes and audits German property management bills. Using Google's Gemini AI and OCR technology, it automatically detects calculation errors, anomalies, and potential overcharges in:

- 🏠 **Hausgeldabrechnungen** (Homeowner Association Bills)
- 🔥 **Heizkostenabrechnungen** (Heating Cost Bills)
- ⚡ **Energieabrechnungen** (Energy Bills - KALO/Techem)
- 📊 **Nebenkostenabrechnungen** (Rental Operating Cost Statements)

---

## ✨ Features

### 📄 Document Processing
- **PDF Upload** with drag-and-drop support
- **OCR Text Extraction** using Tesseract.js with German language support
- **PDF Rendering** using Puppeteer for accurate text extraction

### 🤖 AI Analysis
- **Gemini 1.5 Flash** integration for intelligent bill auditing
- **Error Detection** for calculation mistakes
- **Anomaly Flagging** for unusual charges
- **Legal Compliance Checks** (§556 BGB for Nebenkosten)

### 📊 Comparison & Analytics
- **Year-over-Year Comparison** with deviation analysis
- **Automatic Comparison** on new bill upload
- **Manual Comparison** between any two bills
- **Cost History Charts** with trend visualization

### 👥 Multi-User System
- **Role-based Access Control** (Tenant, Admin)
- **Property Management** with tenant assignment
- **Admin Dashboard** with AI chatbot for data queries

### 🔐 Security
- **JWT Authentication** with secure token handling
- **Password Hashing** using bcrypt
- **Protected Routes** for authenticated users only

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js 18.x | Runtime environment |
| Express.js | Web framework |
| MongoDB/Mongoose | Database & ODM |
| Puppeteer | PDF rendering |
| Tesseract.js | OCR text extraction |
| Google Generative AI | Gemini 1.5 Flash |
| JWT | Authentication |
| Multer | File uploads |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18.x | UI framework |
| Vite | Build tool |
| React Router | Client-side routing |
| Chart.js | Data visualization |
| Axios | HTTP client |


### DevOps
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Render | Cloud hosting |
| MongoDB Atlas | Cloud database |
| GitHub Actions | CI/CD (optional) |

---

## 📁 Project Structure

```
Teamprojekt/
├── 📁 client/                    # React Frontend
│   ├── 📁 public/               # Static assets
│   ├── 📁 src/
│   │   ├── 📁 components/       # Reusable UI components
│   │   │   ├── AdminChatbot.jsx    # AI chatbot for admins
│   │   │   ├── AnalysisResult.jsx  # Bill analysis display
│   │   │   ├── FileUpload.jsx      # File upload component
│   │   │   └── Navbar.jsx          # Navigation bar
│   │   │
│   │   ├── 📁 context/          # React Context providers
│   │   │   └── AuthContext.jsx     # Authentication state
│   │   │
│   │   ├── 📁 pages/            # Page components
│   │   │   ├── AdminDashboard.jsx  # Admin control panel
│   │   │   ├── AnalysisPage.jsx    # Document analysis view
│   │   │   ├── ComparisonPage.jsx  # Bill comparison
│   │   │   ├── Dashboard.jsx       # User dashboard
│   │   │   ├── HistoryPage.jsx     # Document history
│   │   │   ├── Home.jsx            # Landing page
│   │   │   ├── Login.jsx           # Login form
│   │   │   ├── PropertiesPage.jsx  # Property management
│   │   │   └── Register.jsx        # Registration form
│   │   │
│   │   ├── 📁 tests/            # Frontend tests (Vitest)
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   │
│   ├── index.html               # HTML template
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
│
├── 📁 server/                    # Node.js Backend
│   ├── 📁 middleware/           # Express middlewares
│   │   └── auth.js                 # JWT verification
│   │
│   ├── 📁 models/               # Mongoose schemas
│   │   ├── Bill.js                 # Bill analysis data
│   │   ├── Document.js             # Uploaded documents
│   │   ├── Property.js             # Properties
│   │   └── User.js                 # User accounts
│   │
│   ├── 📁 routes/               # API endpoints
│   │   ├── auth.js                 # Authentication routes
│   │   ├── chatbot.js              # AI chatbot routes
│   │   ├── documents.js            # Document management
│   │   └── properties.js           # Property management
│   │
│   ├── 📁 services/             # Business logic
│   │   ├── gemini.js               # Gemini AI integration
│   │   └── ocr.js                  # OCR processing
│   │
│   ├── 📁 tests/                # Backend tests (Jest)
│   ├── 📁 uploads/              # Uploaded files (temp)
│   ├── server.js                # Express server entry
│   ├── package.json             # Backend dependencies
│   └── .env                     # Environment variables
│
├── Dockerfile                   # Docker configuration
├── package.json                 # Root package.json
├── DEPLOYMENT.md               # Deployment guide
├── WEEKLY_REPORT.md            # Project progress report
└── README.md                   # This file
```

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **MongoDB** (local) or MongoDB Atlas account
- **Google Cloud** account with Gemini API access
- **Git** for version control

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Rohan779861/Teamprojekt_Wise2025-26.git
cd Teamprojekt_Wise2025-26
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Install Server Dependencies

```bash
cd server
npm install
```

### 4. Install Client Dependencies

```bash
cd ../client
npm install
```

### 5. Set Up Environment Variables

Create a `.env` file in the `server` directory:

```bash
cd ../server
touch .env
```

Add the required environment variables (see [Environment Variables](#-environment-variables) section).

---

## 🔐 Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/abrechnungswaechter

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-here

# Google Gemini API Key
GEMINI_API_KEY=your-gemini-api-key-here

# Server Port (optional, default: 5000)
PORT=5000

# Node Environment
NODE_ENV=development
```

### How to Get API Keys

1. **MongoDB Atlas**:
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Create a database user
   - Get the connection string

2. **Gemini API Key**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Enable the Generative Language API

---

## ▶️ Running the Application

### Development Mode

**Option 1: Run Both Servers Concurrently**

From the root directory:
```bash
npm run dev
```

**Option 2: Run Servers Separately**

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

### Production Mode

```bash
# Build the frontend
cd client
npm run build

# Start the production server
cd ../server
NODE_ENV=production npm start
```

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/user` | Get current user |

### Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload & analyze document |
| GET | `/api/documents` | List all documents |
| GET | `/api/documents/:id` | Get single document |
| DELETE | `/api/documents/:id` | Delete document |
| POST | `/api/documents/compare` | Compare two documents |

### Properties

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/properties` | List all properties |
| POST | `/api/properties` | Create property |
| PUT | `/api/properties/:id` | Update property |
| DELETE | `/api/properties/:id` | Delete property |
| POST | `/api/properties/:id/tenants` | Assign tenants |

### Chatbot

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chatbot` | Send message to AI chatbot |

---

## 🧪 Testing

### Backend Tests (Jest)

```bash
cd server
npm test
```

### Frontend Tests (Vitest)

```bash
cd client
npm test
```

### Test Coverage

```bash
# Backend coverage
cd server
npm run test:coverage

# Frontend coverage
cd client
npm run test:coverage
```

---

## 🚀 Deployment

### Docker Deployment

1. **Build the Docker image**:
```bash
docker build -t abrechnungswaechter .
```

2. **Run the container**:
```bash
docker run -p 5000:5000 \
  -e MONGODB_URI="your-mongodb-uri" \
  -e JWT_SECRET="your-jwt-secret" \
  -e GEMINI_API_KEY="your-gemini-api-key" \
  abrechnungswaechter
```

### Render Deployment

1. Connect your GitHub repository to Render
2. Create a new Web Service
3. Set the build command: `docker build`
4. Add environment variables in Render dashboard
5. Deploy!

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## 👥 Team

| Name | GitHub | Role |
|------|--------|------|
| **Bhavya** | [@bhavya-shukla](https://github.com/bhavya-shukla) | Backend Developer |
| **Saransh** | [@s1Saransh](https://github.com/s1Saransh) | Frontend Developer |
| **Rohan G.** | [@Rohan779861](https://github.com/Rohan779861) | Full-Stack Lead |
| **Ishika** | [@Ishika0000](https://github.com/Ishika0000) | AI/ML Engineer |
| **Om** | [@rupavatiaom](https://github.com/rupavatiaom) | Testing/QA |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🔗 Links

- **Live Application**: [https://teamprojekt-wise2025-26.onrender.com](https://teamprojekt-wise2025-26.onrender.com)
- **GitHub Repository**: [https://github.com/Rohan779861/Teamprojekt_Wise2025-26](https://github.com/Rohan779861/Teamprojekt_Wise2025-26)
- **Issues Board**: [https://github.com/Rohan779861/Teamprojekt_Wise2025-26/issues](https://github.com/Rohan779861/Teamprojekt_Wise2025-26/issues)
- **Weekly Report**: [WEEKLY_REPORT.md](./WEEKLY_REPORT.md)

---

<div align="center">
  <p>Made with ❤️ by the Teamprojekt WiSe 2025-26 Team</p>
  <p>🇩🇪 Designed for German Property Management</p>
</div>