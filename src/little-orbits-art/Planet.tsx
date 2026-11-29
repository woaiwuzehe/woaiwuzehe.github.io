import type { Scene } from './types';
import { t } from './i18n';
import { Resident } from './Resident';

export function Planet({
  scene,
  empty = false,
  avatarType,
  onResidentActivate,
  residentLabel,
  label = '小星球',
}: {
  scene: Scene;
  empty?: boolean;
  avatarType?: string;
  onResidentActivate?: () => void;
  residentLabel?: string;
  label?: string;
}) {
  const purple = scene.theme === 'lavender';
  const color = purple ? '#B8ACD9' : '#E9BD83';
  const line = purple ? '#71668e' : '#ac8156';
  const has = (item: string) => scene.decorations.includes(item as never);
  return (
    <svg
      className="planet-art"
      viewBox="0 0 480 400"
      role={onResidentActivate ? 'group' : 'img'}
      aria-label={t(label)}
    >
      <ellipse
        cx="241"
        cy="250"
        rx="224"
        ry="59"
        transform="rotate(-18 241 250)"
        fill="none"
        stroke={purple ? '#716b91' : '#897758'}
        strokeWidth="1"
        strokeDasharray="3 8"
        opacity=".65"
      />
      <g className="planet-body">
        <path
          d="M80 241 C71 149 127 105 217 103 C306 93 391 140 397 225 C414 311 354 365 256 368 C160 379 89 331 80 241Z"
          fill={empty ? '#777b90' : color}
        />
        <path
          d="M91 241 C113 314 197 352 284 344 C337 340 373 322 392 291 C367 347 321 369 248 369 C158 375 93 329 84 268Z"
          fill={empty ? '#666b82' : line}
          opacity=".18"
        />
        <g
          fill="none"
          stroke={empty ? '#555e79' : line}
          strokeWidth="2"
          opacity=".4"
          strokeLinecap="round"
        >
          <path d="M120 246q14-7 25-1m137 47q15-7 28 0M176 324l7 2m150-91l8-2M145 198l4-1M242 345l5-1" />
          <ellipse cx="159" cy="283" rx="13" ry="5" transform="rotate(16 159 283)" />
          <ellipse cx="332" cy="266" rx="9" ry="4" />
          <path d="M212 208l4 1m-69 118l3 1m173-17l5 0M301 181l5 1" />
        </g>
        {!empty && (
          <>
            <g transform="translate(284 87) rotate(14)">
              <path
                d="M0 39L35 5 74 39"
                fill="#b67968"
                stroke="#604a45"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M7 38h60v49H7z"
                fill={purple ? '#e0d4db' : '#f0ddbc'}
                stroke="#6c5a52"
                strokeWidth="2"
              />
              <path d="M31 58h16v29H31z" fill="#796d68" />
              <path
                d="M12 48h14v14H12zm39 0h12v14H51z"
                fill={scene.light === 'warm' ? '#f8cf7f' : '#7f8494'}
                stroke="#6c5a52"
                strokeWidth="1.5"
              />
              <path d="M58 9v16" stroke="#6c5a52" strokeWidth="8" />
            </g>
            {has('tree') && (
              <g transform="translate(121 100) rotate(-20)">
                <path
                  d="M0 68V18m0 35l-14-16m14 6l17-16"
                  fill="none"
                  stroke="#6a7256"
                  strokeWidth="4"
                />
                <path d="M0 0c-33 1-37 38-12 43C-32 61 6 71 12 47C44 43 31 2 0 0Z" fill="#9CAE92" />
                <path d="M0 20v48" stroke="#6a7256" strokeWidth="2" />
              </g>
            )}
            {has('lamp') && (
              <g transform="translate(266 98)">
                <path d="M0 67V14" stroke="#685a50" strokeWidth="3" />
                <path
                  d="M-14 24h28L6 3H-6Z"
                  fill={scene.light === 'warm' ? '#ffe1a0' : '#a7a293'}
                  stroke="#685a50"
                  strokeWidth="2"
                />
                <path d="M-10 68h20" stroke="#685a50" strokeWidth="3" />
              </g>
            )}
            <g
              transform={
                scene.pose === 'lying'
                  ? 'translate(207 109)'
                  : scene.pose === 'sitting'
                    ? 'translate(210 119)'
                    : 'translate(210 109)'
              }
            >
              <Resident avatarType={avatarType} scene={scene} />
            </g>
          </>
        )}
        {empty && (
          <g stroke="#a6aabd" fill="none" strokeWidth="2" opacity=".6">
            <path d="M203 141h68v53h-68zM197 141l40-30 40 30M230 194v-30h15v30" />
            <path d="M161 178v-30m-10 12l10-10 10 10" />
          </g>
        )}
      </g>
      {/* Keep the hit target outside the floating planet body. */}
      <g
        transform={
          scene.pose === 'lying'
            ? 'translate(207 109)'
            : scene.pose === 'sitting'
              ? 'translate(210 119)'
              : 'translate(210 109)'
        }
      >
        {onResidentActivate && (
          <rect
            x={scene.pose === 'lying' ? -79 : -44}
            y="-31"
            width={scene.pose === 'lying' ? 143 : 88}
            height="101"
            rx="12"
            fill="transparent"
            className="resident-hit"
            role="button"
            tabIndex={0}
            aria-label={residentLabel}
            onClick={(e) => {
              e.stopPropagation();
              onResidentActivate();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onResidentActivate();
              }
            }}
          />
        )}
      </g>
      <circle cx="48" cy="280" r="3" fill={color} />
      <path d="M416 121v12m-6-6h12" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}
