import { h, bytes } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, launch } from '../core/wm.js';
import { icon } from '../core/icons.js';
import { button } from '../core/ui.js';
import { aboutFan } from '../story/index.js';

register({
  id: 'about', name: 'About This Computer', icon: 'about', single: true,
  open: () => openWindow({
    app: 'about', title: 'About This Computer', width: 320, height: 456, resizable: false,
    body: h('div', { class: 'about' }, icon('logo', 'big'), h('h1', null, 'rdergOS'), h('p', null, 'Version 1.0, Lagoon'),
      h('dl', { class: 'info' }, [['Processor', '8 cores, one of them trying'], ['Memory', '8 GB'], ['Fan', aboutFan()], ['On disk', bytes(fs.size('/'))], ['Built', '23 November 2026']].map(([a, b]) => [h('dt', null, a), h('dd', null, b)])),
      button('How it was made', () => launch('scribble', { path: fs.exists(fs.HOME + '/Documents/A short history.txt') ? fs.HOME + '/Documents/A short history.txt' : '/System/version.txt' })),
      h('small', null, 'Made by rderg')),
  }),
});
