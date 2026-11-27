import { GameApp } from './core/GameApp';

async function bootstrap(): Promise<void> {
  const mount = document.getElementById('game-root');
  if (!mount) throw new Error('Missing #game-root container');

  const game = new GameApp(mount);
  await game.init();

  // Register Offline PWA Service Worker in production builds (keeps dev HMR instant!)
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

void bootstrap();
