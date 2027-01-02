// every vehicle's model, built in steps; made() gives the one that was built ahead, or builds it on the spot
import { finish } from './modules.js';
import { stepsDrone } from './model.js';
import { stepsPalm } from './palm-model.js';
import { stepsCrawler } from './crawl-model.js';
import { stepsProwler } from './prowl-model.js';
import { stepsStrike } from './strike-model.js';
import { stepsValkyrie } from './valkyrie-model.js';
import { stepsRover } from './rover-model.js';
import { stepsDash } from './dash-model.js';
import { stepsCar } from './car-model.js';
import { stepsVacuum } from './vacuum-model.js';
import { stepsDelivery } from './delivery-model.js';
import { stepsTaxi } from './taxi-model.js';
export const STEPS = { scout: stepsDrone, palm: stepsPalm, crawl: stepsCrawler, prowl: stepsProwler, strike: stepsStrike, valkyrie: stepsValkyrie, rover: stepsRover, dash: stepsDash, car: stepsCar, vacuum: stepsVacuum, delivery: stepsDelivery, taxi: stepsTaxi };
export const AHEAD = {};
export const made = k => AHEAD[k] ?? finish(STEPS[k](true));
