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

RUN mkdir -p /var/cache/nginx/client_temp && \
    chown -R nginx:nginx /var/cache/nginx && \
    chmod -R 755 /var/cache/nginx
WORKDIR /usr/share/nginx/html

# Supprimer les fichiers par défaut de Nginx (index.html)
RUN rm -rf ./*

# Copier les fichiers générés lors de la construction dans le dossier Nginx
COPY --from=build /app/www .

# Ajouter un fichier de configuration Nginx en fonction de l'environnement
COPY nginx.conf /etc/nginx/nginx.conf.template


COPY entrypoint.sh /entrypoint.sh


# Forcer l'exécution avec root pour éviter les permissions refusées
USER root

# Assurez-vous que les répertoires nécessaires existent et ont les bonnes permissions
RUN mkdir -p /var/cache/nginx /var/run && chmod -R 777 /var/cache/nginx /var/run
RUN chmod +x /entrypoint.sh
RUN chmod -R 777 /etc/nginx/conf.d
EXPOSE 8080
ENTRYPOINT ["/entrypoint.sh"]
