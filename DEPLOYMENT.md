# 🚀 Deployment Guide (Free Tier)

This guide documents how to deploy **Abrechnungswächter** for free using **Render** and **MongoDB Atlas**.

---

## 1. Database: MongoDB Atlas (Free Tier)
1.  Create a free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas).
2.  Create a new project and a **Shared Cluster** (free).
3.  Go to **Network Access** → Add IP Address → **Allow Access from Anywhere** (0.0.0.0/0).
4.  Go to **Database Access** → Add New Database User (choose a username and a strong password).
5.  Go to **Clusters** → **Connect** → **Connect your application**.
6.  Copy the **Connection String** (e.g., `mongodb+srv://<user>:<password>@cluster0.mongodb.net/abrechnungswaechter`).

---

## 2. API: Gemini API Key
Since you have a paid key, you don't need to worry about rate limits, but the setup is the same:
1.  Obtain your key from [Google AI Studio](https://aistudio.google.com/).

---

## 3. Hosting: Render.com (Web Service)
1.  Create a free account at [render.com](https://render.com/).
2.  Click **New +** → **Web Service**.
3.  Connect your GitHub repository.
4.  **Configuration Settings**:
    *   **Name**: `abrechnungswaechter`
    *   **Region**: Choose one closest to you.
    *   **Instance Type**: `Free`
    *   **Runtime**: `Docker` (This is critical because we use a `Dockerfile` to handle Puppeteer/Tesseract dependencies).
5.  **Environment Variables**:
    Click **Advanced** → **Add Environment Variable**:
    *   `MONGODB_URI`: Your MongoDB Atlas connection string.
    *   `JWT_SECRET`: A long random string for token security.
    *   `GEMINI_API_KEY`: Your paid Gemini key.
    *   `NODE_ENV`: `production`
6.  Click **Create Web Service**.

---

## 4. Why Docker?
We use a **Dockerfile** for deployment because:
1.  **Puppeteer Support**: Scanned PDF analysis requires Chrome dependencies that aren't available in standard Node.js environments.
2.  **Unified App**: It builds the React frontend and serves it through the Node.js backend on a single port, saving you money by using only one free service instance.

---

## 5. Local Production Test
To test the production build locally before pushing:
```bash
# Build the client
cd client && npm run build && cd ..

# Start the server in production mode
NODE_ENV=production node server/server.js
```
The app will be available at `http://localhost:5000`.
