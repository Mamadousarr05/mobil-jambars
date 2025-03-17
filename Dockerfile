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

# Construire l'application Ionic pour la production
RUN npm run build --prod

# Étape 2 : Utiliser une image Nginx pour servir l'application
FROM nginx:alpine

# Copier les fichiers générés lors de la construction dans le dossier Nginx
COPY --from=build /app/www /usr/share/nginx/html

# Ajouter un fichier de configuration Nginx en fonction de l'environnement
ARG ENV=prod
COPY nginx.$ENV.conf /etc/nginx/conf.d/default.conf

# Exposer le port 80 pour l'application
EXPOSE 80

# Démarrer Nginx en mode foreground
CMD ["nginx", "-g", "daemon off;"]
