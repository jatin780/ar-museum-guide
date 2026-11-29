FROM node:20-alpine

WORKDIR /app

# Copy package files and install
COPY package*.json ./
RUN npm ci --omit=dev

# Copy all source
COPY . .

# Build the React frontend
RUN npm run build

# Expose port and start the Express server
EXPOSE 5000
CMD ["node", "server/index.js"]
