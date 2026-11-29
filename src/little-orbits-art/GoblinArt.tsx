// Approved C standing art. Pure SVG shared by production and the development comparisons.
export type GoblinFaceVariant = 'A' | 'B' | 'C' | 'D';

function GoblinFace({ variant }: { variant: GoblinFaceVariant }) {
  const outline = '#715b4c';
  if (variant === 'A')
    return (
      <g data-part="face" data-face-variant="A">
        <path d="M-13-2Q-9-6-5-2Q-8 3-12 1Z" fill="#e7dfc8" stroke={outline} strokeWidth=".85" />
        <path d="M3-4Q8-8 12-4Q9 1 5-1Z" fill="#e7dfc8" stroke={outline} strokeWidth=".85" />
        <path
          d="M-8.7-3Q-6-3-6.6-.5Q-7 1.2-8.6.5Q-10-.5-8.7-3Z
        M8-5Q10.5-5 10-2.5Q9.3-.8 7.8-1.5Q6.5-2.5 8-5Z"
          fill="#655440"
        />
        <path d="M1 1L3 4.5Q1.5 6 .1 5.4" fill="none" stroke="#7d7055" strokeWidth=".85" />
        <path d="M5 12.5Q7 13.2 9.5 12" fill="none" stroke={outline} strokeWidth=".9" />
      </g>
    );
  const curious = variant === 'C' || variant === 'D';
  const refined = variant === 'D';
  return (
    <g data-part="face" data-face-variant={variant}>
      <path
        d={
          curious
            ? 'M-12.9-1.6C-12.9-7-4.8-6.6-4.7-1.4C-4.7 3.1-12.9 3.3-12.9-1.6Z'
            : 'M-12.7-1.2C-13-5.3-4.9-5.4-4.9-1.3C-4.6 2.8-12.3 2.6-12.7-1.2Z'
        }
        fill="#e7dfc8"
        stroke={refined ? 'none' : outline}
        strokeWidth={curious ? '.5' : '.55'}
      />
      <path
        d={
          curious
            ? 'M3-2.1C2.9-7.1 11.1-7.3 11.4-2.2C11.6 2.6 3.1 2.5 3-2.1Z'
            : 'M3.2-2.3C3-6.2 11-6.3 11.2-2.1C11.5 1.8 3.5 1.9 3.2-2.3Z'
        }
        fill="#e7dfc8"
        stroke={refined ? 'none' : outline}
        strokeWidth={curious ? '.5' : '.55'}
      />
      <path
        d={
          curious
            ? 'M-11-2.1C-11-5.1-6.6-5.1-6.5-2.2C-6.4.7-10.9.8-11-2.1Z M5-2.8C4.9-5.8 9.5-5.8 9.5-2.9C9.7.1 5.1.2 5-2.8Z'
            : 'M-10.9-1.4C-11-4.2-6.7-4.3-6.7-1.5C-6.5 1.3-10.7 1.5-10.9-1.4Z M5.1-2.6C5-5.5 9.4-5.5 9.5-2.7C9.7.2 5.3.3 5.1-2.6Z'
        }
        fill="#655440"
        transform={refined ? 'translate(.65 .15)' : undefined}
        data-part="pupils"
      />
      {refined && (
        <path
          d="M-12.4-3Q-12.1-4.4-10.6-4.9M3.5-3.8Q4-5.4 5.6-5.8"
          fill="none"
          stroke={outline}
          strokeWidth=".35"
          opacity=".5"
          data-part="eye-edge"
        />
      )}
      <path
        d={
          refined
            ? 'M1.1 3.3l1.4 .7'
            : curious
              ? 'M.8 3.7Q2 4.7 3.2 3.6'
              : 'M.3 3.6Q1.7 4.9 3.1 3.8'
        }
        fill="none"
        stroke="#7d7055"
        strokeWidth=".65"
      />
      <path
        d={curious ? 'M2.6 8.9Q4 9.6 5.4 8.8' : 'M1.7 8.5Q4.5 10.3 7 8.2'}
        fill="none"
        stroke={outline}
        strokeWidth=".75"
      />
    </g>
  );
}

export function GoblinStandingDrawing({
  face = 'A',
  study = true,
}: { face?: GoblinFaceVariant; study?: boolean } = {}) {
  const outline = '#715b4c';
  const headAndFace = <GoblinHead face={face} />;
  return (
    <g
      className={study ? 'goblin-standing-study' : 'goblin-standing-art'}
      data-avatar="goblin"
      data-pose="standing"
      data-prototype={study ? 'standing-only' : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M-19 66Q-2 62 20 66Q13 69-6 68Z" fill="#635b50" opacity=".12" />

      {/* Actual calves and ankles, connected beneath the hem. */}
      <g fill="#7f8975" stroke={outline} strokeWidth="1.1">
        <path d="M-9 44Q-1 43-2 49L-7 59-8 63-13 62-12 57-11 51Z" />
        <path d="M4 45Q11 43 12 49L10 57 12 63 6 64 4 58 5 51Z" />
      </g>
      <g fill="#aa997d" stroke={outline} strokeWidth="1.05">
        <path d="M-13 60Q-8 59-7 63Q-6 66-12 66L-19 65Q-21 62-16 62Z" />
        <path d="M7 61Q11 59 13 63L18 65Q20 68 13 67L6 66Z" />
      </g>

      {/* Palms precede the cuff shapes so each sleeve naturally overlaps a wrist. */}
      <g fill="#a6b496" stroke={outline} strokeWidth="1">
        <path d="M-23 39Q-19 38-18 41L-18 45Q-16 46-18 48Q-22 50-24 46L-25 43Z" />
        <path d="M18 36Q22 35 23 39L22 42Q21 45 18 43L15 41Q14 38 18 36Z" />
      </g>

      {/* One complete shoulder-to-hip shirt; no band around an oval body. */}
      <path
        d="M-7 18Q-14 18-18 24L-22 31-24 40Q-22 43-17 41L-14 32
        L-13 43-14 47-7 50 1 48 11 51 16 46 13 30
        L17 34 16 37Q19 40 23 39L26 34Q26 30 22 26L16 21Q11 17 5 18Z"
        fill="#ada2bb"
        stroke={outline}
        strokeWidth="1.35"
      />
      <path d="M-5 15L-6 22Q-1 27 7 22L6 14Z" fill="#a6b496" />
      <path d="M-8 19L-2 25 2 23 6 25 10 19" fill="none" stroke="#897a94" strokeWidth=".9" />
      <path
        d="M-24 38q4 2 7 1m0-7-1 6M17 35l5 3M-10 45l4 1"
        fill="none"
        stroke="#897a94"
        strokeWidth=".7"
      />
      <path d="M3 29Q5 28 6 30Q5 32 3.5 31Z" fill="#d9bd90" stroke="#89775d" strokeWidth=".65" />

      {face === 'D' ? (
        <g data-part="head-and-ears" transform="rotate(3 0 20)">
          {headAndFace}
        </g>
      ) : (
        headAndFace
      )}
    </g>
  );
}

export function GoblinHead({
  face = 'C',
  resting = false,
}: {
  face?: GoblinFaceVariant;
  resting?: boolean;
}) {
  const outline = '#715b4c';
  return (
    <>
      {/* Ears open sideways: their width is much greater than their rise. */}
      <g fill="#a6b496" stroke={outline} strokeWidth="1.3">
        <path
          d={
            resting
              ? 'M-17-11Q-24-17-28-32Q-16-29-14-21L-12-5Z'
              : 'M-17-11Q-26-14-43-16Q-40-7-32-2Q-25 5-18 5L-13-3Z'
          }
        />
        <path
          d={
            resting
              ? 'M17-13Q25-18 34-19Q32-10 25-5L18 2 14-4Z'
              : 'M17-13Q28-17 42-21Q40-12 33-6Q27 1 20 3L14-4Z'
          }
        />
      </g>
      <path
        d={resting ? 'M-23-25l6 10M28-14l-6 8' : 'M-35-11Q-29-8-23-4M34-15Q28-11 24-7'}
        fill="none"
        stroke="#859575"
        strokeWidth=".85"
      />

      {/* Narrow forehead, fuller cheeks and a softly narrowing chin. */}
      <path
        d="M-14-18Q-5-25 7-21Q19-20 21-8
        Q25 1 20 10Q16 18 6 21Q-5 24-14 15
        Q-23 10-22 0Q-23-10-14-18Z"
        fill="#a6b496"
        stroke={outline}
        strokeWidth="1.45"
      />
      <path d="M-10-20Q-6-26-2-22L2-25 7-21" fill="#a6b496" stroke={outline} strokeWidth="1.1" />

      <GoblinFace variant={face} />
    </>
  );
}
