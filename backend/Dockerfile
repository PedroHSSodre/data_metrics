FROM node:18-alpine

WORKDIR /app

# Copia arquivos de dependências primeiro (otimiza o cache do Docker)
COPY package*.json ./
RUN npm install

# Copia o restante do código
COPY . .

EXPOSE 8080

# Em desenvolvimento, você pode usar ts-node-dev ou nodemon
CMD ["npm", "run", "dev"]