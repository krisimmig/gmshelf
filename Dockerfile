FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY client ./client
RUN npm run build

FROM node:22-slim

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3001 \
    GMSHELF_DB_PATH=/app/data/gmshelf.db \
    COOKIE_SECURE=false

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node server ./server
COPY --from=builder --chown=node:node /app/client/dist ./client/dist

RUN mkdir -p /app/data /app/server/public/uploads && \
    chown -R node:node /app/data /app/server/public/uploads

USER node

EXPOSE 3001

CMD ["node", "server/index.js"]
