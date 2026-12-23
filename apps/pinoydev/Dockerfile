FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src src
COPY public public
COPY old-site old-site
RUN mkdir data && chown node data
USER node
ENV NODE_ENV=production
VOLUME /app/data
EXPOSE 3000
CMD ["sh", "-c", "node src/setup.js && exec node src/server.js"]
