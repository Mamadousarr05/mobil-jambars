#!/bin/sh

# Vérifie que les variables d'environnement sont définies, sinon attribue des valeurs par défaut
export MOBILE_JAMBARS_URL=${MOBILE_JAMBARS_URL:-"https://mobile.jambars-rec.orange-sonatel.com"}
export ENV_API_GATEWAY=${ENV_API_GATEWAY:-"https://gateway.jambars-rec.orange-sonatel.com"}

# Vérification des permissions et correction si nécessaire
if [ ! -w /etc/nginx/conf.d ]; then
  echo "Permissions insuffisantes sur /etc/nginx/conf.d, modification en cours..."
  chmod -R 755 /etc/nginx/conf.d || { echo "Erreur lors de la modification des permissions"; exit 1; }
fi

if [ ! -w /var/run ]; then
  echo "Permissions insuffisantes sur /var/run, modification en cours..."
  chmod -R 755 /var/run || { echo "Erreur lors de la modification des permissions"; exit 1; }
fi

if [ ! -w /etc/nginx/nginx.conf ]; then
  echo "Permissions insuffisantes sur /etc/nginx/nginx.conf, modification en cours..."
  chmod 755 /etc/nginx/nginx.conf || { echo "Erreur lors de la modification des permissions"; exit 1; }
fi

# Remplacer les variables dans le fichier de configuration Nginx
# Utiliser un fichier template avec des variables explicites, sans toucher aux variables internes de Nginx comme $uri
envsubst '${MOBILE_JAMBARS_URL} ${ENV_API_GATEWAY}' < /etc/nginx/nginx.conf.template > /etc/nginx/conf.d/default.conf

# Vérifier la configuration de Nginx avant de démarrer
nginx -t || exit 1

# Démarrer Nginx
exec nginx -g 'daemon off;'
