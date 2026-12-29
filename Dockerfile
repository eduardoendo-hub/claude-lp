# Página pronta em site/, gerada por scripts/exportar.mjs a partir do repositório impacta-ofertas.
# A versão antiga (index.html da raiz + inject-*.js) continua no repositório só para volta rápida: basta reverter este arquivo.
FROM nginx:alpine
COPY site /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
