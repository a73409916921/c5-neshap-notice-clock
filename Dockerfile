FROM node:22-alpine
WORKDIR /app
COPY package.json index.html styles.css ./
COPY src ./src
ENV PORT=8000 DATA_FILE=/data/db.json
VOLUME ["/data"]
EXPOSE 8000
USER node
CMD ["node","src/server.js"]
