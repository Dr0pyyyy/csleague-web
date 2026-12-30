# syntax=docker/dockerfile:1
# Verze webu pro Riot. Postup je v README.md, „Kontejner s verzí pro Riot“.
# Verze i otisk obrazu jsou pevné, změna je vždy vědomá.
ARG NODE_IMAGE=node:24.24.0-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

# Build běží na procesoru počítače, který obraz staví. Výsledek je jen JavaScript.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
WORKDIR /src
ENV NEXT_TELEMETRY_DISABLED=1 SITE_VARIANT=riot SITE_URL=https://riot.csleague.cz BUILD_STANDALONE=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# sharp zmenšuje obrázky, web to má vypnuté a knihovna by byla pro jiný procesor.
RUN npx next build \
 && rm -rf .next-riot/standalone/node_modules/sharp .next-riot/standalone/node_modules/@img \
 && cp -R public .next-riot/standalone/public \
 && cp -R .next-riot/static .next-riot/standalone/.next-riot/static

FROM ${NODE_IMAGE}
# Balíčkovač za běhu není potřeba.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /opt/yarn* /usr/local/bin/yarn*
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
# Soubory patří rootovi, proces běží jako node a nic v nich nezmění.
COPY --from=build /src/.next-riot/standalone ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", "server.js"]
