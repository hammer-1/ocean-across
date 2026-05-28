FROM node:20-alpine

WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

EXPOSE 8000

CMD ["sh", "-c", "npx prisma db push --accept-data-loss 2>/dev/null || true; node dist/index.js"]
