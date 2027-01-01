import { Api } from './api.js';
import { Update } from './update.js';
import { Router } from './router.js';
import { Lab } from './lab.js';
import { Code } from './code.js';
import { Quiz } from './quiz.js';
import { Guide } from './guide.js';
import { icon } from './ui.js';

for (const node of document.querySelectorAll('[data-icon]')) node.outerHTML = icon(node.dataset.icon);
const release = document.querySelector('meta[name="webapp-build"]').content;
const update = new Update(new Api(), release, due => { document.querySelector('.update').hidden = !due; });
const screens = { lab: Lab, code: Code, quiz: Quiz, guide: Guide };
new Router(document.querySelector('main'), screens, update).start();
