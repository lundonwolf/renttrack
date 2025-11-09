# Backend Dockerfile
FROM node:18-alpine AS builder

# Install OpenSSL for Prisma and PostgreSQL client for backups
RUN apk add --no-cache openssl openssl-dev postgresql-client

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Production stage
FROM node:18-alpine

# Install OpenSSL for Prisma and PostgreSQL client for backups
RUN apk add --no-cache openssl openssl-dev postgresql-client

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install production dependencies only
RUN npm install --omit=dev

# Copy Prisma client and built files from builder
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist

# Create directories for generated files
RUN mkdir -p /app/generated /app/uploads /app/backups

# Expose port
EXPOSE 5000

# Run migrations and start server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
