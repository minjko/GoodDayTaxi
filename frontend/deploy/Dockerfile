# 화면만 제공하는 웹 서버 이미지. frontend 폴더에서 만든다.
# docker build -f deploy/Dockerfile -t gooddaytaxi-web .
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
# 실제 배포에서는 --build-arg로 실제 클라이언트 키를 넘긴다. 비밀 키는 넣지 않는다.
ARG VITE_TOSS_CLIENT_KEY
RUN if [ -z "$VITE_TOSS_CLIENT_KEY" ]; then unset VITE_TOSS_CLIENT_KEY; fi; npm run build:web

# root가 아닌 사용자로 실행하는 nginx
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
# 바꿀 수 있는 값. 다른 $ 변수는 nginx의 것이라 건드리지 않는다.
ENV NGINX_ENVSUBST_FILTER="^(GATEWAY_URL|TRUSTED_PROXY)$" \
    GATEWAY_URL=http://localhost:8080 \
    TRUSTED_PROXY=127.0.0.1
EXPOSE 8080
