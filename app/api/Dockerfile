# Build context is the repository root (see render.yaml).
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN npm ci --workspace=api --workspace=@repo/db
ENV NODE_ENV=production
# Apply pending migrations, then start the API.
CMD ["sh", "-c", "cd packages/db && npx prisma migrate deploy && cd /app/app/api && node src/index.js"]
