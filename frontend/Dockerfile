FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY app ./app

EXPOSE 3001

ENV NODE_ENV=development

CMD ["npm", "run", "dev"]
