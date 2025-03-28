# Étape 1 : Utiliser une image Node pour la construction de l'application
FROM node:18-alpine AS build

# Définir le répertoire de travail à l'intérieur du conteneur
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer une version compatible de npm et installer les dépendances
RUN npm install -g npm@10
RUN npm install --legacy-peer-deps

# Copier le reste des fichiers du projet
COPY . .

ARG ENVIRONMENT

ENV ENVIRONMENT=$ENVIRONMENT

# Construire l'application Ionic pour la production
RUN npm run build --${ENVIRONMENT}

# Étape 2 : Utiliser une image Nginx pour servir l'application
FROM nginx:alpine

WORKDIR /usr/share/nginx/html

# Supprimer les fichiers par défaut de Nginx (index.html)
RUN rm -rf ./*

# Copier les fichiers générés lors de la construction dans le dossier Nginx
COPY --from=build /app/www .

# Ajouter un fichier de configuration Nginx en fonction de l'environnement
COPY nginx.conf /etc/nginx/conf.d/default.conf


COPY entrypoint.sh /entrypoint.sh


RUN chmod +x /entrypoint.sh
# Passer à root pour éviter les problèmes de permissions
USER root
# Exposer le port 80 pour l'application
EXPOSE 80

# Démarrer Nginx en mode foreground
ENTRYPOINT ["/entrypoint.sh"]
