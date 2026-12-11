import { initNav } from './nav.js';
import { initHero3D } from './hero-3d.js';
import { initStakeholders } from './stakeholders.js';
import { initWorkflows } from './workflows.js';
import { initVoiceAgent } from './voice-agent.js';
import { initPolish } from './polish.js';

document.documentElement.classList.remove('no-js');

initNav();
initHero3D();
initStakeholders();
initWorkflows();
initVoiceAgent();
initPolish();
