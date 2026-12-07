FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN mkdir -p uploads logs

EXPOSE 3000

CMD ["npm", "start"]