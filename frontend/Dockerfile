# The frontend as a container image: the built pages behind nginx, which also hands /api to the backend.
# One image serves both sites; the container's settings choose which one:
#   PAGE      index.html for the public site, admin.html for the quest desk
#   BACKEND   host and port of the backend the site talks to

FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /src/dist /usr/share/nginx/html
ENV PAGE=index.html BACKEND=backend:8080
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --retries=6 CMD wget --quiet --spider http://127.0.0.1:8080/health || exit 1
