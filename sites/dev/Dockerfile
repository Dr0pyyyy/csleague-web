# syntax=docker/dockerfile:1
# Bez parametrů verze webu pro Riot, postup je v README.md, „Kontejner s verzí pro Riot“.
# Obrazy pro dev.csleague.cz (veřejná verze) i riot.csleague.cz staví .github/workflows/dev.yml.
# Verze i otisk obrazu jsou pevné, změna je vždy vědomá.
ARG NODE_IMAGE=node:24.24.0-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

# Build běží na procesoru počítače, který obraz staví. Výsledek je jen JavaScript.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
WORKDIR /src
ARG SITE_VARIANT=riot
ARG SITE_URL=https://riot.csleague.cz
ARG SITE_DEV_BAR=
ENV NEXT_TELEMETRY_DISABLED=1 BUILD_STANDALONE=1 SITE_VARIANT=$SITE_VARIANT SITE_URL=$SITE_URL SITE_DEV_BAR=$SITE_DEV_BAR
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# sharp zmenšuje obrázky, web to má vypnuté a knihovna by byla pro jiný procesor.
RUN npx next build \
 && if [ "$SITE_VARIANT" = riot ]; then DIST=.next-riot; else DIST=.next; fi \
 && mv "$DIST/standalone" /out \
 && rm -rf /out/node_modules/sharp /out/node_modules/@img \
 && cp -R public /out/public \
 && cp -R "$DIST/static" "/out/$DIST/static"

FROM ${NODE_IMAGE}
# Balíčkovač za běhu není potřeba.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /opt/yarn* /usr/local/bin/yarn*
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
# Soubory patří rootovi, proces běží jako node a nic v nich nezmění.
COPY --from=build /out ./
# Commit, který ukazuje /version.txt. Až tady, ať se kvůli němu nestaví znovu celý web.
ARG APP_COMMIT=
ENV APP_COMMIT=$APP_COMMIT
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", "server.js"]
