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

# BUG 2 FIX: Migrations and seeds have been removed from this CMD.
# Running `prisma migrate deploy` here caused a race condition when Kubernetes
# scaled the Deployment to multiple replicas — every pod attempted concurrent
# schema migrations on startup, causing lock conflicts and crashes.
#
# Migrations now run ONCE via a dedicated Kubernetes Job (k8s/jobs/migrate-job.yaml)
# executed by Jenkins in the "Run Database Migrations" stage before the Deployment
# is scaled up.  Seeding is idempotent and safe in the Job as well.
CMD ["sh", "-c", "if [ -n \"$DATABASE_URL_FILE\" ]; then export DATABASE_URL=\"$(cat \"$DATABASE_URL_FILE\")\"; fi; node dist/index.js"]
