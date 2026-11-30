import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import cron from "node-cron";
import { app } from "../server";

describe("API avec tests de planification cron", () => {
  let cronSchedules: cron.ScheduledTask[] = [];

  before(() => {
    // Setup: arrêter tous les crons avant de commencer
    cronSchedules.forEach((task) => task.stop());
    cronSchedules = [];
  });

  after(() => {
    // Cleanup: arrêter tous les crons après les tests
    cronSchedules.forEach((task) => task.stop());
    cronSchedules = [];
  });

  describe("Tests d'endpoints basiques", () => {
    it("GET /ping - devrait retourner pong", async () => {
      const response = await request(app).get("/ping").expect(200);

      assert.ok(response.body.message === "pong");
      assert.ok(response.body.timestamp);
    });

    it("GET /health - devrait retourner le statut du serveur", async () => {
      const response = await request(app).get("/health").expect(200);

      assert.ok(response.body);
    });
  });

  describe("Tests d'API avec cron - Vérifier la cohérence", () => {
    it("devrait exécuter une tâche cron avant de faire des requêtes API", async () => {
      let taskExecuted = false;

      const task = cron.schedule("*/1 * * * * *", () => {
        taskExecuted = true;
      });
      cronSchedules.push(task);

      // Attendre que la tâche s'exécute
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Faire une requête API après l'exécution cron
      const response = await request(app).get("/ping").expect(200);

      assert.ok(taskExecuted, "La tâche cron devrait avoir été exécutée");
      assert.ok(response.body.message === "pong");

      task.stop();
    });

    it("devrait supporter plusieurs tâches cron en parallèle", async () => {
      let counter1 = 0;
      let counter2 = 0;

      const task1 = cron.schedule("*/1 * * * * *", () => {
        counter1++;
      });

      const task2 = cron.schedule("*/2 * * * * *", () => {
        counter2++;
      });

      cronSchedules.push(task1, task2);

      // Attendre 2.5 secondes
      await new Promise((resolve) => setTimeout(resolve, 2500));

      // Faire des requêtes API
      const response1 = await request(app).get("/ping").expect(200);
      const response2 = await request(app).get("/health").expect(200);

      assert.ok(counter1 >= 2, `counter1 devrait être >= 2, got ${counter1}`);
      assert.ok(counter2 >= 1, `counter2 devrait être >= 1, got ${counter2}`);
      assert.ok(response1.body.message === "pong");
      assert.ok(response2.body);

      task1.stop();
      task2.stop();
    });
  });

  describe("Tests de charge API avec cron en arrière-plan", () => {
    it("devrait gérer les requêtes API pendant l'exécution de crons", async () => {
      let cronExecutionCount = 0;

      const task = cron.schedule("*/1 * * * * *", () => {
        cronExecutionCount++;
      });
      cronSchedules.push(task);

      // Faire plusieurs requêtes API pendant que cron tourne
      const responses = await Promise.all([
        request(app).get("/ping"),
        request(app).get("/health"),
        request(app).get("/ping"),
      ]);

      await new Promise((resolve) => setTimeout(resolve, 1200));

      const finalCronCount = cronExecutionCount;

      // Vérifier que toutes les requêtes ont réussi
      assert.strictEqual(responses[0].status, 200);
      assert.strictEqual(responses[1].status, 200);
      assert.strictEqual(responses[2].status, 200);

      // Vérifier que cron s'est exécuté
      assert.ok(finalCronCount >= 1, `Cron devrait s'être exécuté, count: ${finalCronCount}`);

      task.stop();
    });
  });

  describe("Tests de timing avec cron et API", () => {
    it("devrait mesurer le temps de réponse de l'API avec cron en arrière-plan", async () => {
      const task = cron.schedule("*/1 * * * * *", () => {
        // Tâche légère
      });
      cronSchedules.push(task);

      const startTime = Date.now();
      await request(app).get("/ping").expect(200);
      const responseTime = Date.now() - startTime;

      // La réponse devrait être rapide (moins de 500ms)
      assert.ok(responseTime < 500, `Response time was ${responseTime}ms`);

      task.stop();
    });

    it("devrait exécuter une tâche cron à des intervalles réguliers", async () => {
      const executionTimes: number[] = [];

      const task = cron.schedule("*/1 * * * * *", () => {
        executionTimes.push(Date.now());
      });
      cronSchedules.push(task);

      await new Promise((resolve) => setTimeout(resolve, 3500));

      // Devrait avoir entre 3 et 4 exécutions (1 par seconde)
      assert.ok(
        executionTimes.length >= 3,
        `Devrait avoir au moins 3 exécutions, en a ${executionTimes.length}`
      );

      // Vérifier que les intervalles sont approximativement de 1 seconde
      if (executionTimes.length >= 2) {
        const intervals = [];
        for (let i = 1; i < executionTimes.length; i++) {
          intervals.push(executionTimes[i] - executionTimes[i - 1]);
        }

        intervals.forEach((interval) => {
          assert.ok(
            interval >= 900 && interval <= 1100,
            `Interval ${interval}ms is not close to 1000ms`
          );
        });
      }

      task.stop();
    });
  });

  describe("Tests d'intégration cron + API", () => {
    it("devrait continuer à servir les requêtes API même si cron échoue", async () => {
      let errorCount = 0;

      const task = cron.schedule("*/1 * * * * *", () => {
        errorCount++;
        // Simuler une erreur occasionnelle
        if (errorCount % 2 === 0) {
          throw new Error("Simulated cron error");
        }
      });
      cronSchedules.push(task);

      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Les requêtes API devraient toujours fonctionner
      const response1 = await request(app).get("/ping").expect(200);
      const response2 = await request(app).get("/health").expect(200);

      assert.ok(response1.body.message === "pong");
      assert.ok(response2.body);

      task.stop();
    });

    it("devrait supporter l'arrêt et le redémarrage de cron pendant l'exécution API", async () => {
      let executionCount = 0;

      const task = cron.schedule("*/1 * * * * *", () => {
        executionCount++;
      });
      cronSchedules.push(task);

      await new Promise((resolve) => setTimeout(resolve, 1200));
      const countBefore = executionCount;

      // Arrêter cron
      task.stop();

      // Faire une requête API
      await request(app).get("/ping").expect(200);

      // Redémarrer cron
      task.start();

      await new Promise((resolve) => setTimeout(resolve, 1200));
      const countAfter = executionCount;

      assert.ok(countBefore >= 1);
      assert.ok(countAfter > countBefore, "Cron devrait s'être exécuté après redémarrage");

      task.stop();
    });
  });

  describe("Tests d'expressions cron valides", () => {
    it("devrait valider les expressions cron communes", () => {
      const validExpressions = {
        "0 0 * * *": "Chaque jour à minuit",
        "0 9 * * 1-5": "Jours de semaine à 9h",
        "*/30 * * * *": "Toutes les 30 minutes",
        "0 0 1 * *": "Premier jour du mois",
        "0 12 * * 0": "Chaque dimanche à midi",
      };

      Object.entries(validExpressions).forEach(([expression, description]) => {
        const isValid = cron.validate(expression);
        assert.ok(isValid, `${description} (${expression}) devrait être valide`);
      });
    });

    it("devrait rejeter les expressions cron invalides", () => {
      const invalidExpressions = ["not a cron", "* * * * * * *", "60 * * * *"];

      invalidExpressions.forEach((expression) => {
        const isValid = cron.validate(expression);
        assert.strictEqual(isValid, false, `${expression} devrait être invalide`);
      });
    });
  });
});
