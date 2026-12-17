FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY src/web/package*.json ./src/web/
COPY src/web/server/package*.json ./src/web/server/
COPY src/web/client/package*.json ./src/web/client/

RUN npm run install:all

COPY . .

RUN npm run build

ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001

CMD ["npm", "start"]
