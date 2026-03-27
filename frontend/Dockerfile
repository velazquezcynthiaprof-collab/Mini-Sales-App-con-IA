FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY app ./app

EXPOSE 3001

# Bind to all interfaces so it's reachable from outside the container.
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0", "-p", "3001"]

