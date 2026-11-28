import { useEffect, useMemo, useRef, useState } from '@lynx-js/react';
import { useApp } from '../app/providers/AppStore.js';

const BOLT_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <path d="M58 8 L22 54 L46 54 L38 92 L78 44 L53 44 Z" fill="#FFD633" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
  <path d="M56 14 L29 50 L46 50 L42 74 L70 46 L52 46 Z" fill="#FFE770" opacity="0.72"/>
  <circle cx="38" cy="52" r="4.2" fill="#FF7A95" opacity="0.75"/>
  <circle cx="62" cy="52" r="4.2" fill="#FF7A95" opacity="0.75"/>
  <path d="M44 55 Q50 61 57 54" fill="none" stroke="#182033" stroke-width="3.2" stroke-linecap="round"/>
</svg>`;

const BOLT_EXCITED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <path d="M58 8 L22 54 L46 54 L38 92 L78 44 L53 44 Z" fill="#FFD633" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>
  <path d="M56 14 L29 50 L46 50 L42 74 L70 46 L52 46 Z" fill="#FFE770" opacity="0.78"/>
  <circle cx="37" cy="51" r="4.8" fill="#FF6B8B" opacity="0.88"/>
  <circle cx="63" cy="51" r="4.8" fill="#FF6B8B" opacity="0.88"/>
  <ellipse cx="50" cy="57" rx="5" ry="5.5" fill="#182033"/>
  <ellipse cx="50" cy="59" rx="3" ry="2" fill="#FF7A95"/>
</svg>`;

/**
 * Playful animated MathBolt mascot badge:
 * bouncing lightning character with blinking/winking eyes, orbiting sparks,
 * and an interactive zap-pop reaction on tap.
 */
export function MathBoltLogo({
  size = 56,
  interactive = false,
  onZap,
}: {
  size?: number;
  interactive?: boolean;
  onZap?: () => void;
}) {
  const { theme, tapFeedback } = useApp();
  const [excited, setExcited] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerZap = () => {
    if (!interactive) return;
    tapFeedback();
    setExcited(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setExcited(false), 900);
    onZap?.();
  };

  const radius = Math.round(size * 0.29);
  const boltSize = Math.round(size * 0.84);
  const eyeSize = Math.max(6, Math.round(size * 0.145));
  const pupilSize = Math.max(3, Math.round(eyeSize * 0.54));
  const sparkSize = Math.max(9, Math.round(size * 0.2));

  const boltMarkup = useMemo(
    () => (excited ? BOLT_EXCITED_SVG : BOLT_BODY_SVG),
    [excited],
  );

  const badge = (
    <view
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radius}px`,
        backgroundColor: theme.primary,
        backgroundImage: `linear-gradient(145deg, ${theme.primarySoft} 0%, ${theme.primary} 55%, ${theme.primaryDeep} 100%)`,
        borderWidth: '1.5px',
        borderStyle: 'solid',
        borderColor: 'rgba(255, 255, 255, 0.48)',
        boxShadow: `0 12px 24px ${theme.primary}4D, inset 0 2px 4px rgba(255, 255, 255, 0.45)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {/* liquid glass top highlight */}
      <view
        style={{
          position: 'absolute',
          top: '3px',
          left: '6px',
          right: '6px',
          height: `${Math.round(size * 0.34)}px`,
          borderRadius: `${Math.round(radius * 0.8)}px`,
          backgroundColor: 'rgba(255, 255, 255, 0.22)',
        }}
      />

      {/* animated mascot body + blinking googly eyes */}
      <view
        className={excited ? 'mb-zap-pop' : 'mb-bolt-wiggle'}
        style={{
          width: `${boltSize}px`,
          height: `${boltSize}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <svg
          content={boltMarkup}
          style={{ width: `${boltSize}px`, height: `${boltSize}px` }}
        />

        {/* animated eyes overlay */}
        <view
          className="mb-blink"
          style={{
            position: 'absolute',
            top: `${Math.round(boltSize * 0.36)}px`,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: `${Math.max(3, Math.round(size * 0.06))}px`,
          }}
        >
          {/* left eye */}
          <view
            style={{
              width: `${eyeSize}px`,
              height: `${eyeSize}px`,
              borderRadius: `${eyeSize / 2}px`,
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <view
              style={{
                width: `${pupilSize}px`,
                height: `${pupilSize}px`,
                borderRadius: `${pupilSize / 2}px`,
                backgroundColor: '#141B2D',
                transform: excited ? 'translate(1px, -1px)' : 'translate(1px, 0px)',
              }}
            />
          </view>

          {/* right eye (winks when excited!) */}
          <view
            style={{
              width: `${eyeSize}px`,
              height: excited ? `${Math.max(2, Math.round(eyeSize * 0.32))}px` : `${eyeSize}px`,
              borderRadius: `${eyeSize / 2}px`,
              backgroundColor: excited ? '#141B2D' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {!excited ? (
              <view
                style={{
                  width: `${pupilSize}px`,
                  height: `${pupilSize}px`,
                  borderRadius: `${pupilSize / 2}px`,
                  backgroundColor: '#141B2D',
                  transform: 'translate(-1px, 0px)',
                }}
              />
            ) : null}
          </view>
        </view>
      </view>

      {/* floating funny math sparks */}
      <view
        className="mb-spark-a"
        style={{
          position: 'absolute',
          top: `-${Math.round(sparkSize * 0.25)}px`,
          right: `-${Math.round(sparkSize * 0.2)}px`,
          width: `${sparkSize + 4}px`,
          height: `${sparkSize + 4}px`,
          borderRadius: `${(sparkSize + 4) / 2}px`,
          backgroundColor: theme.accent,
          borderWidth: '1.5px',
          borderStyle: 'solid',
          borderColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 4px 10px ${theme.accent}66`,
        }}
      >
        <text style={{ fontSize: `${Math.max(8, sparkSize - 2)}px`, fontWeight: '900', color: '#141B2D' }}>
          {excited ? '!' : '+'}
        </text>
      </view>

      <view
        className="mb-spark-b"
        style={{
          position: 'absolute',
          bottom: `-${Math.round(sparkSize * 0.2)}px`,
          left: `-${Math.round(sparkSize * 0.2)}px`,
          width: `${sparkSize + 2}px`,
          height: `${sparkSize + 2}px`,
          borderRadius: `${(sparkSize + 2) / 2}px`,
          backgroundColor: theme.primarySoft,
          borderWidth: '1.5px',
          borderStyle: 'solid',
          borderColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <text style={{ fontSize: `${Math.max(7, sparkSize - 3)}px`, fontWeight: '900', color: '#FFFFFF' }}>
          {'×'}
        </text>
      </view>
    </view>
  );

  if (!interactive) return badge;
  return (
    <view bindtap={triggerZap} className="aru-pressable">
      {badge}
    </view>
  );
}
