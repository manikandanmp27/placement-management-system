import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { checkBackendHealth } from '../api/client';

const BackendStatusContext = createContext(null);

const GRACE_MS = 500;
const HEALTH_TIMEOUT_MS = 12000;
const RETRY_DELAY_MS = 2500;

export function BackendStatusProvider({ children }) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'waking' | 'ready'
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [lastError, setLastError] = useState(null);
  const [bypassed, setBypassed] = useState(false);

  const mountedRef = useRef(true);
  const statusRef = useRef('checking');
  const wakeSleeperRef = useRef(null);

  const updateStatus = useCallback((next) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const retryNow = useCallback(() => {
    if (wakeSleeperRef.current) {
      const resolve = wakeSleeperRef.current;
      wakeSleeperRef.current = null;
      resolve();
    }
  }, []);

  const bypassWait = useCallback(() => {
    setBypassed(true);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const startedAt = Date.now();

    const graceTimer = setTimeout(() => {
      if (mountedRef.current && statusRef.current === 'checking') {
        updateStatus('waking');
      }
    }, GRACE_MS);

    const elapsedTimer = setInterval(() => {
      if (mountedRef.current && statusRef.current !== 'ready') {
        setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }
    }, 1000);

    async function pollUntilReady() {
      let currentAttempt = 0;

      while (mountedRef.current && statusRef.current !== 'ready') {
        currentAttempt += 1;
        setAttempt(currentAttempt);

        try {
          await checkBackendHealth(HEALTH_TIMEOUT_MS);
          if (!mountedRef.current) return;

          clearTimeout(graceTimer);
          clearInterval(elapsedTimer);
          setLastError(null);
          updateStatus('ready');
          return;
        } catch (err) {
          if (!mountedRef.current) return;

          clearTimeout(graceTimer);
          if (statusRef.current === 'checking') {
            updateStatus('waking');
          }

          if (err?.name === 'AbortError') {
            setLastError('Backend did not respond within 12s — Render container is still booting.');
          } else if (err?.status) {
            setLastError(`Backend returned HTTP ${err.status} while starting up.`);
          } else {
            setLastError('Waiting for backend server to accept connections...');
          }

          await new Promise((resolve) => {
            const timer = setTimeout(() => {
              wakeSleeperRef.current = null;
              resolve();
            }, RETRY_DELAY_MS);
            wakeSleeperRef.current = () => {
              clearTimeout(timer);
              resolve();
            };
          });
        }
      }
    }

    pollUntilReady();

    return () => {
      mountedRef.current = false;
      clearTimeout(graceTimer);
      clearInterval(elapsedTimer);
      if (wakeSleeperRef.current) {
        wakeSleeperRef.current();
        wakeSleeperRef.current = null;
      }
    };
  }, [updateStatus]);

  const value = {
    status,
    isReady: status === 'ready',
    isChecking: status === 'checking',
    isWaking: status === 'waking',
    elapsedSeconds,
    attempt,
    lastError,
    bypassed,
    bypassWait,
    retryNow,
  };

  return (
    <BackendStatusContext.Provider value={value}>
      {children}
    </BackendStatusContext.Provider>
  );
}

export function useBackendStatus() {
  const ctx = useContext(BackendStatusContext);
  if (!ctx) {
    throw new Error('useBackendStatus must be used within a BackendStatusProvider');
  }
  return ctx;
}

export default BackendStatusContext;
