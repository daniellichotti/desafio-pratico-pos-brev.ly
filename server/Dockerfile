# syntax=docker/dockerfile:1

FROM node:26-alpine AS base
WORKDIR /usr/src/app

# Full dependency tree, used to build and to run migrations (drizzle-kit is a devDependency)
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build

# Production-only dependencies for the final image
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=prod-deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=node:node /usr/src/app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3333
CMD ["node", "dist/infra/http/server.js"]
