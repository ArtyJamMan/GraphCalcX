/* =====================================
   GRAPHCALCX SPORTS ENGINE
   Expandable Sports Registry
===================================== */

const GCXSportsEngine = (() => {

  const sports = new Map();
  const modules = new Map();

  // Register a new sport or sport template
  function registerSport(definition) {
    if (!definition || !definition.id || !definition.name) {
      throw new Error("Every sport needs an ID and name.");
    }

    const id = definition.id.trim().toLowerCase();

    if (sports.has(id)) {
      throw new Error("This sport is already registered.");
    }

    const sport = {
      ...definition,
      id,
      kind: definition.kind || "built-in"
    };

    sports.set(id, sport);
    return sport;
  }

  // Find a registered sport
  function getSport(id) {
    return sports.get(String(id).toLowerCase()) || null;
  }

  // List every registered sport
  function listSports() {
    return Array.from(sports.values());
  }

  // Register expandable game modules
  function registerModule(type, module) {
    if (!type || !module || !module.id) {
      throw new Error("Modules need a type and ID.");
    }

    if (!modules.has(type)) {
      modules.set(type, new Map());
    }

    const category = modules.get(type);

    if (category.has(module.id)) {
      throw new Error("This module is already registered.");
    }

    category.set(module.id, module);
    return module;
  }

  // List modules by category
  function listModules(type) {
    return Array.from(modules.get(type)?.values() || []);
  }

  // Create a custom sport template
  function createCustomSport(config) {
    return registerSport({
      ...config,
      kind: "custom"
    });
  }

  return {
    registerSport,
    getSport,
    listSports,
    registerModule,
    listModules,
    createCustomSport
  };

})();
// Built-in sport: Basketball
GCXSportsEngine.registerSport({
  id: "basketball",
  name: "Basketball",
  category: "team sport",
  playersPerTeam: 5,
  gameModes: ["5v5", "3v3", "1v1"],
  rules: {
    scoring: {
      freeThrow: 1,
      insideThreePointLine: 2,
      outsideThreePointLine: 3
    },
    timed: true
  }
});
window.GCXSportsEngine = GCXSportsEngine;
