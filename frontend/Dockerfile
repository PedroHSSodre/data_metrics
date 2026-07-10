FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

# Comando para rodar o Vite expondo para a rede interna do container
CMD ["npm", "run", "dev", "--", "--host"]