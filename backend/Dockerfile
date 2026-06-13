FROM node:20-alpine

# Install system dependencies for Prisma
RUN apk add --no-cache openssl libc6-compat

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install all dependencies
RUN npm install

# Copy application files
COPY . .

# Generate Prisma client types
RUN npx prisma generate

# Compile TypeScript
RUN npm run build

# Expose backend port
EXPOSE 5000

# Execute migrations, seed database, and launch Express server
CMD ["sh", "-c", "npx prisma db push && npx prisma db seed && node dist/index.js"]
