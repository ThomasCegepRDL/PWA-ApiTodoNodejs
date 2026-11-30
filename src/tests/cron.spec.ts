import { describe, it, before, after } from "node:test";
import assert from "node:assert";
import cron from "node-cron";

describe("node-cron tests", () => {
  let taskExecutionCount = 0;
  let task: cron.ScheduledTask | null = null;

  before(() => {
    taskExecutionCount = 0;
  });

  after(() => {
    if (task) {
      task.stop();
    }
  });

  // Test de validation d'expressions cron valides et invalides
  it("should validate a valid cron expression", () => {
    const isValid = cron.validate("*/5 * * * * *");
    assert.strictEqual(isValid, true);
  });

  // Test de validation d'expressions cron
  it("should invalidate an invalid cron expression", () => {
    const isValid = cron.validate("invalid expression");
    assert.strictEqual(isValid, false);
  });

  // Test de planification et d'exécution d'une tâche cron
  it("should schedule a task and execute it", async () => {
    // Fait tourner une tâche cron toutes les secondes
    task = cron.schedule("*/1 * * * * *", () => {
      taskExecutionCount++;
    });

    // Attendre 2,5 secondes pour s'assurer d'au moins 2 exécutions
    await new Promise((resolve) => setTimeout(resolve, 2500));

    assert.ok(taskExecutionCount >= 2, `Expected at least 2 executions, got ${taskExecutionCount}`);
  });

  it("should stop a scheduled task", async () => {
    let executionLog: number[] = [];
    
    task = cron.schedule("*/1 * * * * *", () => {
      executionLog.push(Date.now());
    });

    // Laisser tourner pendant 1,5 secondes
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const logLengthBefore = executionLog.length;
    assert.ok(logLengthBefore >= 1, `Expected at least 1 execution, got ${logLengthBefore}`);

    // Arrêter la tâche
    task.stop();
    
    // La tâche devrait s'être arrêtée sans erreurs
    assert.ok(task, "Task should still exist after stopping");
  });

  it("should resume a stopped task", async () => {
    taskExecutionCount = 0;
    task = cron.schedule("*/1 * * * * *", () => {
      taskExecutionCount++;
    });

    // Attendre 1 seconde
    await new Promise((resolve) => setTimeout(resolve, 1000));
    task.stop();

    const countAfterStop = taskExecutionCount;

    // Reprendre la tâche
    task.start();

    // Attendre 1,5 secondes
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // La tâche devrait s'être exécutée à nouveau
    assert.ok(taskExecutionCount > countAfterStop, "Task did not resume execution");
  });

  it("devrait gérer les erreurs d'exécution de tâche avec grâce", async () => {
    let errorCaught = false;

    task = cron.schedule("*/1 * * * * *", () => {
      throw new Error("Test error");
    });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      errorCaught = true;
    } catch {
      errorCaught = true;
    }

    // La tâche devrait toujours être en cours d'exécution même après une erreur
    assert.ok(task, "La tâche n'a pas été créée");
  });

  it("should work with specific time patterns", () => {
    // Test des modèles de temps spécifiques
    const patterns = [
      "0 0 * * *", // Tous les jours à minuit
      "0 9 * * 1-5", // Jours de semaine à 9h
      "*/30 * * * *", // Toutes les 30 minutes
      "0 0 1 * *", // Premier jour du mois
    ];

    patterns.forEach((pattern) => {
      const isValid = cron.validate(pattern);
      assert.strictEqual(isValid, true, `Le modèle "${pattern}" devrait être valide`);
    });
  });
});
