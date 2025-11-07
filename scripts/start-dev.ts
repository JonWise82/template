#!/usr/bin/env tsx
import spawn from 'cross-spawn';
import net from 'net';

function waitForPort(port: number, host = '127.0.0.1', timeout = 30000) {
  return new Promise<void>((resolve, reject) => {
    const start = Date.now();

    (function tryConnect() {
      const socket = new net.Socket();
      socket.setTimeout(1000);
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start > timeout)
          return reject(new Error(`Timeout waiting for ${host}:${port}`));
        setTimeout(tryConnect, 200);
      });
      socket.once('timeout', () => {
        socket.destroy();
        if (Date.now() - start > timeout)
          return reject(new Error(`Timeout waiting for ${host}:${port}`));
        setTimeout(tryConnect, 200);
      });
      socket.connect(port, host, () => {
        socket.end();
        resolve();
      });
    })();
  });
}

async function main() {
  try {
    console.log('Starting Firebase emulators (via pnpm dlx firebase-tools)...');

    const emu = spawn(
      'pnpm',
      [
        'dlx',
        'firebase-tools@latest',
        'emulators:start',
        '--only',
        'firestore,auth,storage',
      ],
      {
        stdio: 'inherit',
      }
    );

    emu.on('error', (err) => {
      console.error('Failed to start Firebase emulators:', err);
    });

    // Wait for the common emulator ports to be ready
    console.log('Waiting for emulator ports to become available...');
    try {
      await Promise.all([
        waitForPort(8080),
        waitForPort(9099),
        waitForPort(9199),
      ]);
    } catch (err: any) {
      console.error(
        'Emulator ports did not become available in time:',
        err?.message || err
      );
      try {
        emu.kill();
      } catch (e) {
        // ignore
      }
      process.exit(1);
    }

    console.log('Emulators ready. Starting Next.js...');

    const next = spawn('pnpm', ['run', 'dev:next'], {
      stdio: 'inherit',
      env: {
        ...(process.env as NodeJS.ProcessEnv),
        NEXT_PUBLIC_USE_FIREBASE_EMULATORS: 'true',
      },
    });

    next.on('exit', (code) => {
      console.log(
        'Next.js exited with code',
        code,
        ' — shutting down emulators.'
      );
      try {
        emu.kill();
      } catch (e) {
        // ignore
      }
      process.exit(code ?? 0);
    });

    process.on('SIGINT', () => {
      console.log('Received SIGINT — shutting down child processes.');
      try {
        next.kill();
        emu.kill();
      } catch (e) {
        // ignore
      }
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.log('Received SIGTERM — shutting down child processes.');
      try {
        next.kill();
        emu.kill();
      } catch (e) {
        // ignore
      }
      process.exit(0);
    });
  } catch (err) {
    console.error('start-dev failed:', err);
    process.exit(1);
  }
}

main();
