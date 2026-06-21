FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install only production dependencies to save disk space
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

# Copy pre-compiled Next.js assets and public files
COPY .next ./.next
COPY public ./public
COPY package.json ./package.json

# Set environment variables
ENV NODE_ENV=production
ENV BACKEND_API_URL=http://backend:5000

# Expose Next.js port
EXPOSE 3000

# Start production server
CMD ["npm", "run", "start"]
