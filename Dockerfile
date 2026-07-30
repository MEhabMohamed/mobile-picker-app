# Use lightweight Node.js Alpine base image
FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy dependency configs
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy source code (frontend and backend files)
COPY . .

# Expose default port
EXPOSE 8080

# Configure environment variables
ENV PORT=8080
ENV NODE_ENV=production

# Run command
CMD ["npm", "start"]
