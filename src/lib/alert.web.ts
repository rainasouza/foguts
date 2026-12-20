// O Expo usa `alert.web.ts` no navegador e `alert.ts` no celular; os dois exportam as mesmas funções.

export async function requestAlertPermission() {
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}

export function notifyCycleEnd(title: string, body: string) {
  playBeep();
  navigator.vibrate?.([200, 100, 200]);
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    // Pelo service worker a notificação funciona melhor no Android instalado.
    navigator.serviceWorker?.ready
      .then((reg) => reg.showNotification(title, { body, icon: '/icon-192.png' }))
      .catch(() => new Notification(title, { body, icon: '/icon-192.png' }));
  }
}

/** Gera um "plim-plim" com a Web Audio API — não precisa de arquivo de som. */
function playBeep() {
  try {
    const ctx = new AudioContext();
    [0, 0.35].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
  } catch {
    // sem áudio disponível: tudo bem
  }
}
