# 🚀 Configuration du Déploiement Automatisé avec GitHub Actions

Ce guide explique comment configurer le déploiement automatisé de ton API sur ton serveur.

## 📋 Prérequis

- Un serveur avec SSH activé (178.128.233.55)
- Node.js 20+ installé sur le serveur
- PM2 installé sur le serveur (`npm install -g pm2`)
- Git installé sur le serveur
- Un compte GitHub

## 🔑 Configuration des Secrets GitHub

Les secrets doivent être configurés dans GitHub pour que le workflow fonctionne.

### Étapes pour ajouter les secrets:

1. Va à ton repository GitHub: `ThomasCegepRDL/PWA-ApiTodoNodejs`
2. Clique sur **Settings** → **Secrets and variables** → **Actions**
3. Clique sur **New repository secret** et ajoute les secrets suivants:

### Secrets à créer:

#### 1️⃣ `SERVER_HOST`
```
Valeur: 178.128.233.55
Description: Adresse IP du serveur
```

#### 2️⃣ `SERVER_USER`
```
Valeur: root
Description: Nom d'utilisateur SSH
```

#### 3️⃣ `DEPLOY_PATH`
```
Valeur: /root/PWA-ApiTodoNodejs
Description: Chemin de déploiement sur le serveur
```

#### 4️⃣ `SERVER_SSH_KEY`
```
Description: Clé privée SSH pour l'authentification
Valeur: [Voir ci-dessous comment générer]
```

## 🔐 Générer une clé SSH pour le déploiement

### Sur ton ordinateur (ou ton serveur local):

```bash
# Générer une nouvelle paire de clés
ssh-keygen -t rsa -b 4096 -f ~/.ssh/github_deploy -N ""

# Afficher la clé privée (à copier dans le secret GitHub)
cat ~/.ssh/github_deploy

# Afficher la clé publique (à ajouter sur le serveur)
cat ~/.ssh/github_deploy.pub
```

### Sur ton serveur (178.128.233.55):

```bash
# Ajouter la clé publique au serveur
echo "COPIE_LA_CLE_PUBLIQUE_ICI" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

**OU** si tu veux utiliser l'authentification par mot de passe SSH:

Remplace la section `Setup SSH Key` dans le workflow par:
```yaml
- name: Setup SSH Key
  run: |
    mkdir -p ~/.ssh
    echo "${{ secrets.SERVER_SSH_PASSWORD }}" > ~/.ssh/ssh_password.txt
    chmod 600 ~/.ssh/ssh_password.txt
```

## ✅ Installation des dépendances sur le serveur

Avant le premier déploiement, connecte-toi au serveur et prépare-le:

```bash
# Se connecter au serveur
ssh root@178.128.233.55

# Installer Node.js (si pas déjà installé)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Installer PM2 globalement
npm install -g pm2

# Créer le répertoire de déploiement
mkdir -p /root/PWA-ApiTodoNodejs

# Configurer PM2 pour démarrer au boot
pm2 startup
pm2 save
```

## 📝 Fichier .env sur le serveur

Crée un fichier `.env` sur ton serveur dans `/root/PWA-ApiTodoNodejs/`:

```bash
# MySQL Configuration
DB_HOST=localhost
DB_USER=todo_user
DB_PASSWORD=your_secure_password
DB_NAME=todo_db

# API Configuration
PORT=3000
NODE_ENV=production

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here

# Middleware
APP_ID=your_app_id
CLIENT_ID=your_client_id
```

## 🔄 Comment fonctionne le workflow

1. **À chaque push** sur n'importe quelle branche:
   - Le code est checkouté
   - Node.js 20 est installé
   - Les dépendances sont installées
   - Le TypeScript est compilé
   - Les tests sont exécutés
   - L'ESLint valide le code

2. **Si la build réussit**, le déploiement commence:
   - Connexion SSH au serveur
   - Clone ou mise à jour du repository
   - Installation des dépendances (production uniquement)
   - Compilation TypeScript
   - Arrêt de l'ancienne instance PM2
   - Démarrage de la nouvelle instance
   - Vérification du statut

## 🎯 Statuts du Workflow

- ✅ **Success**: Déploiement réussi
- ❌ **Failed**: La build ou le déploiement a échoué
- ⏳ **In Progress**: En cours de traitement

Vérifiez le statut dans: https://github.com/ThomasCegepRDL/PWA-ApiTodoNodejs/actions

## 🐛 Dépannage

### L'authentification SSH échoue
- Vérifie que la clé privée est correctement copiée dans le secret `SERVER_SSH_KEY`
- Vérifie que la clé publique est ajoutée à `~/.ssh/authorized_keys` sur le serveur
- Teste la connexion manuellement: `ssh -i ~/.ssh/github_deploy root@178.128.233.55`

### PM2 n'est pas trouvé
```bash
# Sur le serveur:
npm install -g pm2
pm2 startup
pm2 save
```

### Le port 3000 est déjà utilisé
```bash
# Sur le serveur:
pm2 delete todo-api
lsof -i :3000
kill -9 <PID>
```

### Accès à la base de données échoue
- Vérifie que le `.env` est correctement configuré
- Vérifie que MariaDB/MySQL est en cours d'exécution
- Teste la connexion manuellement sur le serveur

## 📊 Monitoring

Pour monitorer ton API en production:

```bash
# Se connecter au serveur
ssh root@178.128.233.55

# Afficher le statut de tous les processus PM2
pm2 status

# Voir les logs en temps réel
pm2 logs todo-api

# Afficher les informations détaillées
pm2 info todo-api

# Dashboard en temps réel
pm2 monit
```

## 🔄 Redémarrer manuellement

```bash
# Sur le serveur:
pm2 restart todo-api

# Ou pour recharger sans interruption:
pm2 reload todo-api
```

## 🚨 Arrêter le service

```bash
# Sur le serveur:
pm2 stop todo-api
pm2 delete todo-api
```

---

**Configuration complétée!** 🎉 Ton API sera maintenant automatiquement déployée sur `178.128.233.55` à chaque push.
