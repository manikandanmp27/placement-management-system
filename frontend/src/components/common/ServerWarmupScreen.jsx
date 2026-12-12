import React from 'react';
import {
  GraduationCap,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Server,
  Clock,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useBackendStatus } from '../../contexts/BackendStatusContext';
import { useTheme } from '../../contexts/ThemeContext';
import { API_BASE_URL } from '../../api/client';

function formatElapsed(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function ServerWarmupScreen() {
  const { elapsedSeconds, attempt, lastError, retryNow, bypassWait } = useBackendStatus();
  const { isDark, toggleTheme } = useTheme();

  // Smooth progress estimate up to 92% over ~60s so user sees continuous forward feedback
  const progressPercent = Math.min(92, Math.max(10, Math.round((elapsedSeconds / 60) * 85 + 10)));

  const stage1Done = elapsedSeconds >= 6;
  const stage2Done = elapsedSeconds >= 25;

  const stages = [
    {
      label: 'Waking Render cloud container',
      done: stage1Done,
      active: !stage1Done,
    },
    {
      label: 'Starting Spring Boot & database pool',
      done: stage2Done,
      active: stage1Done && !stage2Done,
    },
    {
      label: 'Verifying API health check (/api/health)',
      done: false,
      active: stage2Done,
    },
  ];

  const isLocalTarget = API_BASE_URL.includes('localhost') || API_BASE_URL.includes('127.0.0.1');

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-page-bg)',
        padding: 'var(--space-6) var(--space-4)',
        position: 'relative',
      }}
    >
      {/* Theme Toggle */}
      <div
        style={{
          position: 'absolute',
          top: 'var(--space-4)',
          right: 'var(--space-4)',
        }}
      >
        <button
          type="button"
          className="icon-btn icon-btn-bordered"
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={17} strokeWidth={1.75} style={{ color: 'var(--color-warning)' }} />
          ) : (
            <Moon size={17} strokeWidth={1.75} style={{ color: 'var(--color-text-secondary)' }} />
          )}
        </button>
      </div>

      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: 'var(--space-8) var(--space-6)',
          boxShadow: 'var(--shadow-3)',
          borderRadius: 'var(--radius-xl)',
        }}
        role="status"
        aria-live="polite"
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-primary-600)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 'var(--space-3)',
              position: 'relative',
            }}
            aria-hidden="true"
          >
            <GraduationCap size={28} strokeWidth={1.75} />
          </div>

          <h1
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              margin: '0 0 var(--space-2)',
              letterSpacing: '-0.02em',
            }}
          >
            {isLocalTarget ? 'Connecting to CampusHire Backend' : 'Waking Up CampusHire Server…'}
          </h1>

          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-secondary)',
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {isLocalTarget
              ? 'Waiting for the local backend server to finish starting up.'
              : 'Our backend runs on Render’s free tier, which sleeps during inactivity. Initial spin-up usually takes 30–60 seconds — hang tight, we’ll redirect you automatically.'}
          </p>
        </div>

        {/* Progress Bar & Live Timer */}
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-2)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <Loader2 size={14} className="spin" style={{ color: 'var(--color-primary)' }} />
              <span>Checking server • Attempt #{Math.max(1, attempt)}</span>
            </span>
            <span
              className="tabular-nums font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--color-text-primary)',
                fontWeight: 600,
              }}
            >
              <Clock size={13} />
              <span>{formatElapsed(elapsedSeconds)}</span>
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'var(--color-surface-hover)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
              border: '1px solid var(--color-border-subtle)',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                backgroundColor: 'var(--color-primary-600)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.8s ease',
              }}
            />
          </div>
        </div>

        {/* Boot Stages */}
        <div
          style={{
            backgroundColor: 'var(--color-page-bg)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4)',
            marginBottom: 'var(--space-5)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
          }}
        >
          {stages.map((stage, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                fontSize: 'var(--text-xs)',
                color: stage.done
                  ? 'var(--color-text-primary)'
                  : stage.active
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-muted)',
                fontWeight: stage.active ? 600 : 500,
              }}
            >
              {stage.done ? (
                <CheckCircle2 size={16} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
              ) : stage.active ? (
                <Loader2 size={16} className="spin" style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
              ) : (
                <Server size={16} style={{ color: 'var(--color-text-disabled)', flexShrink: 0 }} />
              )}
              <span>{stage.label}</span>
            </div>
          ))}
        </div>

        {/* Live Status Message */}
        {lastError && (
          <p
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
              textAlign: 'center',
              margin: '0 0 var(--space-4)',
              lineHeight: 1.45,
            }}
          >
            {lastError}
          </p>
        )}

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            gap: 'var(--space-3)',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={retryNow}
            style={{ flex: 1, minWidth: '140px', height: '40px' }}
          >
            <RefreshCw size={15} />
            <span>Check Now</span>
          </button>

          {elapsedSeconds >= 8 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={bypassWait}
              style={{ flex: 1, minWidth: '140px', height: '40px' }}
            >
              <span>Continue Anyway</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: 'var(--space-5)',
            paddingTop: 'var(--space-4)',
            borderTop: '1px solid var(--color-border-subtle)',
            textAlign: 'center',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            wordBreak: 'break-all',
          }}
        >
          <span>Target API: </span>
          <code className="font-mono">{API_BASE_URL}</code>
        </div>
      </div>
    </div>
  );
}

export default ServerWarmupScreen;
