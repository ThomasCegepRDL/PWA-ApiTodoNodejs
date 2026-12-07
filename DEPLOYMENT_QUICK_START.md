# 📋 RÉSUMÉ - Configuration GitHub Actions

## ✅ Fichiers créés

1. **`.github/workflows/deploy.yml`** - Le workflow GitHub Actions principal
2. **`GITHUB_ACTIONS_GUIDE.md`** - Guide complet de configuration
3. **`scripts/setup-server.sh`** - Script de préparation du serveur

## 🎯 Configuration rapide

### Étape 1: Préparer ton serveur (178.128.233.55)

```bash
# Télécharge et exécute le script de configuration
curl https://raw.githubusercontent.com/ThomasCegepRDL/PWA-ApiTodoNodejs/main/scripts/setup-server.sh | bash
```

### Étape 2: Générer les clés SSH

**Sur ton ordinateur local:**

```bash
# Générer une paire de clés
ssh-keygen -t rsa -b 4096 -f ~/.ssh/github_deploy -N ""

# Afficher la clé privée (à copier dans le secret GitHub)
cat ~/.ssh/github_deploy

# Afficher la clé publique (à ajouter sur le serveur)
cat ~/.ssh/github_deploy.pub
```

### Étape 3: Ajouter la clé SSH au serveur

**Sur le serveur (178.128.233.55):**

```bash
# Ajouter la clé publique
echo "TON_CLE_PUBLIQUE" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

### Étape 4: Configurer les secrets GitHub

Accède à: **GitHub → Repository → Settings → Secrets and variables → Actions**

Ajoute ces 4 secrets:

| Nom | Valeur |
|-----|--------|
| `SERVER_HOST` | `178.128.233.55` |
| `SERVER_USER` | `root` |
| `DEPLOY_PATH` | `/root/PWA-ApiTodoNodejs` |
| `SERVER_SSH_KEY` | (Contenu de ~/.ssh/github_deploy) |

### Étape 5: Créer le fichier .env sur le serveur

```bash
# Sur le serveur:
nano /root/PWA-ApiTodoNodejs/.env
```

Ajoute:
```env
DB_HOST=localhost
DB_USER=todo_user
DB_PASSWORD=your_secure_password
DB_NAME=todo_db
PORT=3000
NODE_ENV=production
JWT_SECRET=your_jwt_secret_key_here
APP_ID=your_app_id
CLIENT_ID=your_client_id
```

### Étape 6: Tester le déploiement

```bash
# Fais un push sur GitHub
git add .
git commit -m "Setup GitHub Actions deployment"
git push

# Vérifie le statut sur:
# https://github.com/ThomasCegepRDL/PWA-ApiTodoNodejs/actions
```

## 🔄 Processus de déploiement automatique

À chaque **push** sur n'importe quelle branche:

1. ✅ Compilation TypeScript
2. ✅ Exécution des tests
3. ✅ Validation ESLint
4. ✅ Déploiement SSH sur le serveur
5. ✅ Redémarrage avec PM2

## 📊 Monitoring

```bash
# Se connecter au serveur
ssh root@178.128.233.55

# Voir le statut
pm2 status

# Logs en temps réel
pm2 logs todo-api

# Dashboard
pm2 monit
```

## 🆘 Support

Pour plus de détails, consulte **GITHUB_ACTIONS_GUIDE.md**

---

**Prêt à déployer! 🚀**
