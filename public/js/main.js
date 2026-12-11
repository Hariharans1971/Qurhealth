import { initNav } from './nav.js';
import { initMedia } from './media.js';
import { initStakeholders } from './stakeholders.js';
import { initWorkflows } from './workflows.js';
import { initVoiceAgent } from './voice-agent.js';
import { initPolish } from './polish.js';

document.documentElement.classList.remove('no-js');

initNav();
initMedia();
initStakeholders();
initWorkflows();
initVoiceAgent();
initPolish();
