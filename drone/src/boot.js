// Starts the page. In the Garage the models are built a few milliseconds at a time first, so the screens around it never stall.
import { gently } from './modules.js'; import { STEPS, AHEAD } from './builders.js';
(async () => { if (new URLSearchParams(location.search).get('space') === 'garage') for (const k in STEPS) AHEAD[k] = await gently(STEPS[k](true), () => window.__hurry); await import('./main.js'); })();
