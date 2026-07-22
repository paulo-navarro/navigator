FROM php:8.3-apache

# Serve the app from public/ so .env and src/ are never web-accessible.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' \
        /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' \
        /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

COPY public/ /var/www/html/public/
COPY src/ /var/www/html/src/

EXPOSE 80
