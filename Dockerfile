# Use Node.js LTS image
FROM node:18-slim

# Install dependencies for Puppeteer/Chrome
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    procps \
    libgconf-2-4 \
    libnss3 \
    libxss1 \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxrandr2 \
    libxrender1 \
    libxtst6 \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy root package.json
COPY package.json ./

# Copy server package.json and install
COPY server/package.json ./server/
RUN npm install --prefix server --production

# Copy client package.json and install
COPY client/package.json ./client/
RUN npm install --prefix client

# Copy the rest of the app
COPY . .

# Build the client
RUN npm run build --prefix client

# Expose the API port
EXPOSE 5000

# Set environment to production
ENV NODE_ENV=production

# Command to start the server
CMD ["node", "server/server.js"]
