# Guide d'utilisation de Node-Cron avec votre API

## 📋 Vue d'ensemble

Ce guide présente l’utilisation de `Node-Cron` v4.6.0 pour créer et planifier des tâches automatiques dans une API Express.

## 🚀 Installation de cron-node

```bash
npm install express node-cron
```

## 🚀 Installation de nodemon 

```bash
npm install --save-dev nodemon
```

## 📚 Utilisation basique

### Importer node-cron

```typescript
import cron from 'node-cron';
```

### Créer une tâche planifiée

```typescript
// Exécuter une tâche toutes les secondes
const task = cron.schedule('*/1 * * * * *', () => {
  console.log('Tâche exécutée toutes les secondes');
});

// Arrêter la tâche
task.stop();

// Redémarrer la tâche
task.start();
```

## 📅 Format des expressions cron

Le format standard UNIX de cron utilise 5 ou 6 champs :

```text
┌───────────── minute (0 - 59)
│ ┌───────────── heure (0 - 23)
│ │ ┌───────────── jour du mois (1 - 31)
│ │ │ ┌───────────── mois (1 - 12)
│ │ │ │ ┌───────────── jour de la semaine (0 - 7, 0 et 7 représentent le dimanche)
│ │ │ │ │
* * * * *
```

### Exemples d'expressions cron

| Expression | Description |
|-----------|-------------|
| `0 0 * * *` | Chaque jour à minuit |
| `0 9 * * 1-5` | Du lundi au vendredi à 9 h |
| `*/30 * * * *` | Toutes les 30 minutes |
| `0 0 1 * *` | Le premier jour du mois à minuit |
| `0 12 * * 0` | Chaque dimanche à midi |
| `*/1 * * * * *` | Toutes les secondes (6 champs) |
| `*/5 * * * *` | Toutes les 5 minutes |

## 💡 Cas d'utilisation courants

### 1. Nettoyer les fichiers temporaires

```typescript
const task = cron.schedule('0 2 * * *', () => {
  console.log('Nettoyage des fichiers temporaires à 2 h du matin');
  // Votre logique de nettoyage
});
```

### 2. Synchroniser les données

```typescript
const syncTask = cron.schedule('*/15 * * * *', async () => {
  try {
    console.log('Synchronisation des données...');
    // Faire appel à votre base de données ou à une API externe
  } catch (error) {
    console.error('Erreur lors de la synchronisation :', error);
  }
});
```

### 3. Générer des rapports

```typescript
const reportTask = cron.schedule('0 23 * * *', async () => {
  console.log('Génération du rapport quotidien');
  // Votre logique de génération de rapports
});
```

### 4. Envoyer des notifications

```typescript
const notificationTask = cron.schedule('0 9 * * 1-5', () => {
  console.log('Envoi de notifications matinales');
  // Votre logique d'envoi de notifications
});
```

## 🧪 Tests avec Node-Cron

Voir les fichiers de test :

- `src/tests/cron.spec.ts` — Tests de base de node-cron
- `src/tests/api-with-cron.spec.ts` — Tests d'intégration avec votre API
- `src/tests/bedroom-cron.spec.ts` — Création d'une chambre et refus d'un numéro en double, avec une base simulée
- `src/tests/bedroom-database.spec.ts` — Création d'une chambre conservée dans la base configurée

### Exécuter les tests

```bash
# Tous les tests
npm test

# Seulement les tests cron
npm exec tsx -- --test src/tests/cron.spec.ts

# Tests de l'API avec cron
npm exec tsx -- --test src/tests/api-with-cron.spec.ts

# Test de création de chambre avec cron
npm exec tsx -- --test src/tests/bedroom-cron.spec.ts
```

Pour tester avec la base réelle configurée dans `.env`, qui doit contenir au moins
un type de lit :

```powershell
$env:RUN_REAL_BEDROOM_TEST = '1'; npm exec tsx -- --test src\tests\bedroom-database.spec.ts
```

Chaque exécution crée et conserve une nouvelle chambre. Le test est ignoré sans
la variable `RUN_REAL_BEDROOM_TEST`.

## ⚠️ Gestion des erreurs

```typescript
const task = cron.schedule('*/5 * * * *', () => {
  try {
    // Votre code
    console.log('Tâche exécutée');
  } catch (error) {
    console.error('Erreur dans la tâche cron :', error);
  }
});
```

## 🔍 Validation des expressions cron

```typescript
import cron from 'node-cron';

// Valider une expression
const isValid = cron.validate('0 0 * * *');
console.log(isValid); // true ou false

if (!cron.validate('invalid expression')) {
  console.log('Expression invalide');
}
```

## 📊 Résultats des tests actuels

- ✅ **18/19 tests passent**
- Tests de base de cron : ✅
- Tests d'intégration API + cron : ✅
- Tests de timing : ✅
- Tests de gestion des erreurs : ✅

## 🎯 Prochaines étapes

1. **Implémenter des tâches réelles** dans votre `server.ts`
2. **Ajouter du logging** pour suivre les exécutions
3. **Implémenter la persistance** pour suivre les exécutions dans une base de données
4. **Ajouter des alertes** en cas d'erreur d'exécution

## 📝 Exemple complet pour votre server.ts

```typescript
import express from 'express';
import cron from 'node-cron';

// ... autres imports

export const app = express();
const port = process.env.PORT || 3001;

// ... Configuration d'Express

// Tâches cron
if (process.env.NODE_ENV !== 'production') {
  // Tâche de test — toutes les minutes
  cron.schedule('*/1 * * * *', () => {
    console.log('Tâche de test exécutée');
  });
}

// Tâche de nettoyage — chaque jour à 3 h du matin
cron.schedule('0 3 * * *', async () => {
  try {
    console.log('Nettoyage quotidien...');
    // Votre logique
  } catch (error) {
    console.error('Erreur lors du nettoyage :', error);
  }
});

app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
  console.log('📅 Cron tasks are running in the background');
});
```

## 🔗 Ressources

- [Documentation officielle de node-cron](https://github.com/kelektiv/node-cron)
- [Cron Expression Format](https://crontab.guru/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)
- [Medium Cron pour petit projet](https://medium.com/@sujakhu.umesh/building-a-node-js-express-app-with-cron-jobs-using-node-cron-62a22d68824c)

Mise en forme faite par ChatGPT dans la discussion : https://chatgpt.com/c/6b0ce4a0-39c0-83ea-94a6-4a6e43c536ca