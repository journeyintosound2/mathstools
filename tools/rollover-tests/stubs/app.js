export function initializeApp(options, name){ return { name: name || "[DEFAULT]", options }; }
export function getApp(name){ return { name: name || "[DEFAULT]" }; }
export function getApps(){ return []; }
