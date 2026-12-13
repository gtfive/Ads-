FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY backend/package.json ./package.json
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force
COPY backend/src ./src
COPY migrations ./migrations
USER node
EXPOSE 8080
CMD ["sh", "-c", "node src/migrate.js && node src/server.js"]
