# Multi-stage Dockerfile for the NJ MERCH application

ARG BASE_IMAGE=node:20-bullseye
FROM ${BASE_IMAGE} AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-bullseye-slim
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
ENV NODE_ENV=production
ENV DEVOPS_IDENTIFIER=25RP18267-Patrick
EXPOSE 4000
CMD ["node", "dist/server.js"]
