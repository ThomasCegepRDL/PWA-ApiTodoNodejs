# Guide d'intégration — API Banque (`banque.maximlevesque.com`)

> *Ce guide d'intégration a été généré avec l'aide de Gemini.*

Ce document explique aux équipes **Hôtel** et **Quadrivago** comment brancher leurs applications sur l'API bancaire pour effectuer et vérifier des paiements.

**URL de base :** `https://banque.maximlevesque.com/api`

---

## 1. Obtenir vos identifiants marchand (`appId` et `clientId`)

Pour recevoir de l'argent, votre application partenaire (Hôtel ou Quadrivago) doit d'abord posséder un compte à la banque :

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Hotel Saint-Laurent",
  "email": "hotel@exemple.com",
  "phone": "555-123-4567",
  "password": "MonMotDePasseSecurise"
}
```

La réponse contient votre objet `account` avec deux clés uniques :
- **`appId`** (ex: `app_a1b2c3d4e5f6`)
- **`clientId`** (ex: `cli_112233445566`)

> Conservez ces deux valeurs dans votre `.env` ou votre configuration : c'est grâce à elles que la banque sait que le paiement vous est destiné (sans jamais exposer votre numéro de compte).

---

## 2. Authentifier le client qui paie

Dans la fenêtre/modale de paiement, le client se connecte à son propre compte bancaire :

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "client@exemple.com",
  "password": "password123"
}
```

Vous récupérez le **`token`** JWT (ou le cookie `jwt` automatique) ainsi que le solde disponible du client.

---

## 3. Créer une demande de paiement (`pending`)

Envoyez la requête avec le token du client dans le header `Authorization: Bearer <token>` (ou cookie), et vos identifiants partenaire (`appId` et `clientId`) dans le corps JSON ou dans les headers (`x-app-id` / `x-client-id`) :

```http
POST /api/transactions/payment
Authorization: Bearer <token_du_client>
Content-Type: application/json

{
  "appId": "app_a1b2c3d4e5f6",
  "clientId": "cli_112233445566",
  "amount": 250.00,
  "description": "Réservation chambre 101"
}
```

**Réponse :**
```json
{
  "transactionId": "uuid-de-la-transaction",
  "status": "pending",
  "message": "Paiement en attente"
}
```

---

## 4. Traitement automatique (CRON) et vérification

- **Traitement automatique (CRON) :** une tâche planifiée vérifie automatiquement les transactions `pending` chaque minute, valide les soldes et exécute le virement (`status: "success"`).
- **Vérification côté serveur (Hôtel / Quadrivago) :** pour valider que le paiement a bien réussi avant de confirmer la réservation, appelez :
  ```http
  GET /api/transactions/payment/:transactionId
  Authorization: Bearer <token>
  ```
  Vérifiez que `status === "success"` et que `amount` correspond au montant attendu.
