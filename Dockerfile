# Fertiges Image mit der App: docker run -p 8080:80 ghcr.io/jjochum-code/mucksmaeuschen → http://localhost:8080
FROM nginx:1.31-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8
LABEL org.opencontainers.image.source="https://github.com/jjochum-code/Mucksmaeuschen" \
      org.opencontainers.image.description="Ruhespiel für Grundschulklassen: Ist die Klasse leise, wird die Spielwelt lebendig" \
      org.opencontainers.image.licenses="MIT"
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY index.html LICENSE /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY img /usr/share/nginx/html/img
COPY welten /usr/share/nginx/html/welten
