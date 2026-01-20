# Étape 1 : builder
FROM node:20-alpine AS build

WORKDIR /app

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier tout le projet
COPY . .

# Construire le projet Vue.js
RUN npm run build

# Étape 2 : serveur nginx
FROM nginx:stable-alpine

# Copier le build Vue dans le dossier nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copier la config nginx personnalisée (optionnel, surtout pour SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exposer le port
EXPOSE 80

# Démarrer nginx
CMD ["nginx", "-g", "daemon off;"]
