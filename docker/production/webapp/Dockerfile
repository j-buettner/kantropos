FROM caddy:2.8.4

ARG BUILD_OUTPUT_PATH

COPY docker/production/webapp/Caddyfile /etc/caddy/Caddyfile
COPY ${BUILD_OUTPUT_PATH} /srv/
