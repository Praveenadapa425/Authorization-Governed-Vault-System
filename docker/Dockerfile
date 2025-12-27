FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Copy the rest of the application
COPY . .

# Install all dependencies (including dev dependencies) for compilation and deployment
RUN npm install

# Expose port for RPC
EXPOSE 8545

CMD ["sh", "./docker/entrypoint.sh"]