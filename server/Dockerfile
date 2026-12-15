FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

RUN mkdir -p /app/data

ENV PORT=5000
ENV DB_PATH=/app/data/hapa.db

EXPOSE 5000

CMD ["node", "index.js"]

