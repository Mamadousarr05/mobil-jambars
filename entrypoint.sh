#!/bin/sh

# Vérifie que les variables d'environnement sont définies, sinon attribue des valeurs par défaut
export MOBILE_JAMBARS_URL=${MOBILE_JAMBARS_URL:-"https://mobile.jambars-rec.orange-sonatel.com"}
export ENV_API_GATEWAY=${ENV_API_GATEWAY:-"https://gateway.jambars-rec.orange-sonatel.com"}

# Remplace les variables dans le fichier de configuration Nginx
sudo envsubst < /etc/nginx/conf.d/default.conf > /etc/nginx/conf.d/default.conf.tmp
sudo mv /etc/nginx/conf.d/default.conf.tmp /etc/nginx/conf.d/default.conf


# Vérification de la configuration Nginx avant de démarrer
nginx -t || exit 1

# Démarrage de Nginx
exec nginx -g 'daemon off;'
