FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install all dependencies
RUN npm install

# Copy application files
COPY . .

# Set build-time environment variables to ensure production build defaults
ENV NODE_ENV=production
ENV BACKEND_API_URL=http://backend:5000

# Compile production assets
RUN npm run build

# Expose Next.js port
EXPOSE 3000

# Start production server
CMD ["npm", "run", "start"]
