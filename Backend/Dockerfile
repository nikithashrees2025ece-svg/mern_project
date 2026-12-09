
# Use Node.js 22
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy backend source code
COPY . .

# Create logs directory for Winston
RUN mkdir -p logs

# Set production environment
ENV NODE_ENV=production

# Backend port
EXPOSE 5000

# Start LifeLoop backend
CMD ["node", "server.js"]
