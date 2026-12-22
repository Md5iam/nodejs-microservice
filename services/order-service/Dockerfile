# --- Stage 1: Builder (compile TypeScript to JavaScript) ---
FROM node:22-alpine AS builder

WORKDIR /app

# Copy workspace manifests first for better Docker layer caching
COPY package.json package-lock.json ./
COPY services/inventory-service/package.json ./services/inventory-service/
COPY services/order-service/package.json ./services/order-service/
COPY services/payment-service/package.json ./services/payment-service/

# Install all dependencies (including devDependencies like TypeScript)
RUN npm ci --workspace=@ecommerce/order-service

# Copy order-service source code and compile TypeScript to dist/
COPY services/order-service ./services/order-service
RUN npm run build --workspace=@ecommerce/order-service

# --- Stage 2: Runner (lean production runtime image) ---
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy workspace manifests again and install ONLY production dependencies
COPY package.json package-lock.json ./
COPY services/inventory-service/package.json ./services/inventory-service/
COPY services/order-service/package.json ./services/order-service/
COPY services/payment-service/package.json ./services/payment-service/

RUN npm ci --omit=dev --workspace=@ecommerce/order-service

# Copy only the compiled JS output from the builder stage
COPY --from=builder /app/services/order-service/dist ./services/order-service/dist

# Switch working directory to this service
WORKDIR /app/services/order-service

# Document the port this service listens on
EXPOSE 3002

# Run as the built-in non-root user for security
USER node

# Exec form ensures SIGTERM reaches Node.js directly for graceful shutdown
CMD ["node", "dist/server.js"]