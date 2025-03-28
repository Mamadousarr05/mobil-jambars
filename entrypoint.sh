#!/bin/sh

# Vérifie que les variables d'environnement sont définies, sinon attribue des valeurs par défaut
export MOBILE_JAMBARS_URL=${MOBILE_JAMBARS_URL:-"https://mobile.jambars-rec.orange-sonatel.com"}
export ENV_API_GATEWAY=${ENV_API_GATEWAY:-"https://gateway.jambars-rec.orange-sonatel.com"}



# Vérifier les permissions et les corriger si nécessaire
if [ ! -w /etc/nginx/conf.d ]; then
  echo "Permissions insuffisantes sur /etc/nginx/conf.d, modification en cours..."
  chmod -R 777 /etc/nginx/conf.d
fi

if [ ! -w /var/run ]; then
  echo "Permissions insuffisantes sur /var/run, modification en cours..."
  chmod -R 777 /var/run
fi
# Remplace les variables dans le fichier de configuration Nginx
sudo envsubst < /etc/nginx/conf.d/default.conf > /etc/nginx/conf.d/default.conf.tmp
sudo mv /etc/nginx/conf.d/default.conf.tmp /etc/nginx/conf.d/default.conf


# Vérification de la configuration Nginx avant de démarrer
nginx -t || exit 1

# Démarrage de Nginx
exec nginx -g 'daemon off;'
