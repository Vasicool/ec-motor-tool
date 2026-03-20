FROM node:20-slim
WORKDIR /app
COPY package.json ./
RUN npm install
COPY server.js parse_pdf.js index.html ./
EXPOSE 3000
CMD ["node", "server.js"]
