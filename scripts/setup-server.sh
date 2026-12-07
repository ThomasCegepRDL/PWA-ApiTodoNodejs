#!/bin/bash

# Script de configuration du déploiement GitHub Actions
# Exécute ce script sur ton serveur pour préparer l'environnement

set -e

echo "🚀 Préparation du serveur pour le déploiement GitHub Actions"
echo "=============================================================="

# Vérifier si l'utilisateur est root
if [ "$EUID" -ne 0 ]; then 
  echo "❌ Ce script doit être exécuté en tant que root"
  exit 1
fi

# Update et install des dépendances système
echo "📚 Mise à jour des paquets système..."
apt-get update
apt-get install -y curl wget git build-essential

# Vérifier et installer Node.js
echo "🔍 Vérification de Node.js..."
if ! command -v node &> /dev/null; then
  echo "📦 Installation de Node.js 20..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
else
  NODE_VERSION=$(node -v)
  echo "✅ Node.js $NODE_VERSION est déjà installé"
fi

# Installer PM2 globalement
echo "📦 Installation de PM2..."
npm install -g pm2 --silent

# Créer le répertoire de déploiement s'il n'existe pas
DEPLOY_PATH="/root/PWA-ApiTodoNodejs"
echo "📁 Création du répertoire de déploiement..."
mkdir -p "$DEPLOY_PATH"

# Créer le répertoire SSH
echo "🔐 Configuration SSH..."
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# Mettre en place PM2 au démarrage
echo "⚙️ Configuration de PM2 au démarrage..."
pm2 startup -u root --hp /root > /dev/null 2>&1 || true
pm2 save

# Afficher les informations de configuration
echo ""
echo "✅ Configuration du serveur complétée!"
echo ""
echo "📋 Informations du serveur:"
echo "  Node.js: $(node -v)"
echo "  npm: $(npm -v)"
echo "  PM2: $(pm2 -v)"
echo "  Chemin de déploiement: $DEPLOY_PATH"
echo ""
echo "📝 Prochaines étapes:"
echo "  1. Crée un fichier .env dans $DEPLOY_PATH"
echo "  2. Configure les secrets GitHub dans le repository"
echo "  3. Ajoute ta clé SSH publique à ~/.ssh/authorized_keys"
echo ""
echo "🔑 Pour ajouter ta clé SSH:"
echo "  Copie ta clé publique et exécute:"
echo "  echo 'TON_CLE_PUBLIQUE' >> ~/.ssh/authorized_keys"
echo ""
