import { KeyboardTracker } from './keyboard.js';
import { GuideController } from './guide.js';
import { TrainerController } from './trainer.js';
import { Kart3DLab } from './kart3d.js';
import { sound } from './audio.js';

const kb = new KeyboardTracker();
const trainer = new TrainerController(kb);
const lab3d = new Kart3DLab(kb);

const switchTab = (tabId) => {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabId}`);
  });

  trainer.isActiveTab = tabId === 'trainer';
  if (tabId !== 'trainer' && trainer.running) {
    trainer.stop();
  }

  if (tabId === 'lab3d') {
    lab3d.activate();
  } else {
    lab3d.deactivate();
  }
};

new GuideController((techId) => {
  trainer.selectTechnique(techId);
  switchTab('trainer');
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

const soundBtn = document.getElementById('sound-toggle');
soundBtn.addEventListener('click', () => {
  sound.enabled = !sound.enabled;
  soundBtn.classList.toggle('active', sound.enabled);
  soundBtn.textContent = sound.enabled ? '🔊 音效開' : '🔇 靜音';
});
