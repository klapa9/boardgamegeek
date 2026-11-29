FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

RUN npx prisma generate
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_COLLECTION_URL=https://collection.vermeulengames.com
ARG NEXT_PUBLIC_WEBSITE_URL=https://vermeulengames.com
ARG NEXT_PUBLIC_CLERK_SIGN_IN_URL=/signin
ARG NEXT_PUBLIC_CLERK_SIGN_UP_URL
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
