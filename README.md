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
- ⚡ **Energieabrechnungen** (Energy Bills - KALO/Techem/ista)
- 📊 **Nebenkostenabrechnungen** (Rental Operating Cost Statements)

---

## ✨ Features

### 📄 Document Processing
- **PDF Upload** with drag-and-drop support.
- **OCR Text Extraction** using Tesseract.js with German language support.
- **Intelligent Processing**: PDF rendering using Puppeteer for high-accuracy text extraction.

### 🤖 AI Analysis
- **Gemini 1.5 Flash** integration for intelligent bill auditing.
- **Error Detection**: Identifies calculation mistakes and logical inconsistencies.
- **Anomaly Flagging**: Flags unusual charges based on historical data or standard benchmarks.
- **Legal Compliance**: Basic checks for German residency laws and operating cost regulations (§556 BGB).

### 🔍 Global Search
- **Universal Search**: Quickly find Buildings, Apartments, Users, or specific Documents from the Navbar.
- **Fuzzy Matching**: Intelligent search that handles partial names and minor typos.

### 📊 Comparison & Analytics
- **Year-over-Year Comparison**: Automatically calculates deviations between consecutive years.
- **Cost History**: Visualize expense trends across multiple years with interactive charts.
- **Verbrauchsanalyse**: Specific breakdown of consumption-based costs (heating, energy).

### 👥 Property & User Management
- **Building & Apartment Hierarchy**: Structured management of real estate assets.
- **Role-based Access Control** (Tenant, Admin, Manager).
- **Admin Dashboard**: Modernized overview with stats, quick actions, and a robust AI chatbot.
- **Modern UI**: Floating glassmorphism design for a premium user experience.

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
│   │   │   ├── AdminChatbot.jsx    # Robust AI chatbot for admins
│   │   │   ├── AnalysisResult.jsx  # Detailed bill analysis display
│   │   │   ├── FileUpload.jsx      # Multi-step file upload component
│   │   │   └── Navbar.jsx          # Redesigned Glassmorphism Navbar
│   │   │
│   │   ├── 📁 context/          # React Context providers
│   │   │   └── AuthContext.jsx     # Global authentication & user state
│   │   │
│   │   ├── 📁 pages/            # Page components
│   │   │   ├── AdminDashboard.jsx  # Admin stats & activity overview
│   │   │   ├── AnalysisPage.jsx    # Real-time document analysis view
│   │   │   ├── ComparisonPage.jsx  # Year-over-year deviation comparison
│   │   │   ├── Dashboard.jsx       # User/Tenant document overview
│   │   │   ├── HistoryPage.jsx     # Interactive cost history charts
│   │   │   ├── ForgotPassword.jsx  # Password recovery flow
│   │   │   ├── PropertiesPage.jsx  # Building & Apartment management
│   │   │   └── UsersPage.jsx       # Admin user & role management
│   │   │
│   │   ├── App.jsx              # Main routing & layout
│   │   └── index.css            # Design system & Tailwind styles
│   │
│   └── vite.config.js           # Vite configuration
│
├── 📁 server/                    # Node.js Backend
│   ├── 📁 models/               # Mongoose schemas
│   │   ├── Building.js             # Real estate assets
│   │   ├── Apartment.js            # Individual units & tenant links
│   │   ├── User.js                 # Unified user accounts & roles
│   │   ├── Document.js             # Uploaded file metadata
│   │   └── Bill.js                 # Extracted AI analysis results
│   │
│   ├── 📁 routes/               # API endpoints
│   │   ├── auth.js                 # Registration & Login logic
│   │   ├── admin.js                # System stats & global metrics
│   │   ├── search.js               # Global fuzzy search implementation
│   │   ├── buildings.js            # Building CRUD operations
│   │   ├── apartments.js           # Apartment CRUD & assignments
│   │   ├── users.js                # Admin user management
│   │   ├── documents.js            # PDF processing & analysis
│   │   └── chatbot.js              # Gemini-powered intelligent tools
│   │
│   ├── 📁 services/             # Core logic services
│   │   ├── gemini.js               # Advanced tool-calling AI service
│   │   └── ocr.js                  # Tesseract OCR pipeline
│   │
│   ├── server.js                # Express app configuration
│   └── .env                     # Local environment (NEVER COMMITTED)
│
└── Dockerfile                   # Deployment configuration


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
| POST | `/api/auth/register` | Register new user with Secret Code |
| POST | `/api/auth/login` | Secure JWT Login |
| POST | `/api/auth/forgot-password` | Request password reset |

### Buildings & Apartments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/buildings` | List all buildings for selection |
| POST | `/api/buildings` | Create building (Admin Only) |
| GET | `/api/apartments` | List apartments by building |
| POST | `/api/apartments` | Create apartment (Admin Only) |

### Admin & Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard metrics & activity |
| GET | `/api/users` | List all users (Admin Only) |
| POST | `/api/users` | Create user with assignments |
| GET | `/api/search` | Global fuzzy search |

### Analysis

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Multi-page OCR & AI Analysis |
| GET | `/api/documents` | List user's documents |
| POST | `/api/documents/compare` | Compare two specific bills |
| POST | `/api/chatbot/ask` | Tool-calling enabled AI Chat |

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