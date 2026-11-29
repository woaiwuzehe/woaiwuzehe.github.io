import type { ReactNode } from 'react';
import type { AvatarType } from './Resident';

const ink = '#715b4c';
type Parts = { torso: string; legs: string; farLeg: string; feet: string; seam: string };
const goblin: Parts = {
  torso: 'M-23 43Q-19 36-9 37Q0 37 12 41Q25 40 31 49L29 57 20 63Q3 66-12 62L-23 57Z',
  farLeg: 'M22 45Q36 43 42 49L39 56 30 53 22 55Z',
  legs: 'M20 53Q32 49 39 54L37 59 44 60 44 65Q30 66 25 61L18 61Z',
  feet: 'M39 60Q46 58 50 62L53 64Q53 67 43 66L38 65Z',
  seam: 'M-21 44l5 6 4-3M17 56q5-2 8-1',
};
const bodies: Record<AvatarType, Parts> = {
  goblin,
  human_short: {
    torso: 'M-23 44Q-19 37-10 37Q0 38 11 41Q23 41 28 48L27 58Q14 65 0 64L-15 61-23 56Z',
    farLeg: 'M21 46Q32 44 39 49L38 55 30 54 23 55Z',
    legs: 'M20 53Q30 49 36 53Q41 56 37 60L44 61 43 66Q30 67 25 62L18 61Z',
    feet: 'M40 61Q46 59 50 62L52 65Q50 68 42 66L38 65Z',
    seam: 'M-21 44q2 5 7 5M20 54l3 5',
  },
  human_long: {
    torso: 'M-23 44Q-19 37-9 38Q3 38 12 42Q25 42 29 50L25 59Q13 66-1 63L-15 62-23 56Z',
    farLeg: 'M23 47Q34 45 40 50L37 55 29 54 23 57Z',
    legs: 'M21 54Q31 50 37 54L35 60 42 61 41 65Q31 67 25 63L17 61Z',
    feet: 'M38 61Q45 58 49 62L50 65Q46 68 39 66L36 64Z',
    seam: 'M-21 44l5 6 4-3M20 56q3 0 5-1',
  },
  robot: {
    torso: 'M-21 43Q-20 38-13 39L20 43Q28 44 29 51L27 59Q25 65 17 64L-15 61Q-22 60-22 54Z',
    farLeg: 'M23 46L33 46 39 51 36 56 30 52 24 54Z',
    legs: 'M23 54L32 52 38 55 35 61 43 61 43 66 31 66 25 61 20 61Z',
    feet: 'M40 60Q47 58 51 62L53 65 49 67 40 66Z',
    seam: 'M-16 42l-2 14M23 49l-1 7M31 56l4 2',
  },
  scarecrow: {
    torso: 'M-24 44Q-19 36-8 38L11 41Q23 40 31 49L28 53 30 59 24 64 17 62 8 66-3 63-12 64-24 58Z',
    farLeg: 'M22 47Q33 44 41 51L38 57 29 54 22 56Z',
    legs: 'M20 54Q31 50 38 55L35 60 44 61 42 66 30 65 25 61 18 62Z',
    feet: 'M39 59L47 60 50 64 46 67 38 65Z',
    seam: 'M-21 44l5 6 5-3M19 56l4 2',
  },
};

// One continuous near-side arm: shoulder → lowered elbow → wrist at pillow.
// The far-side arm is fully occluded. The plain coordinates are also available
// to the development-only guide; no guide is included by the production art.
export const lyingArmJoints = {
  shoulder: { x: -16, y: 47 },
  elbow: { x: -9, y: 59 },
  wrist: { x: -29, y: 60 },
};
export function getLyingArmJoints(kind: AvatarType) {
  if (kind === 'human_long')
    return { ...lyingArmJoints, elbow: { x: -9, y: 61 }, wrist: { x: -31, y: 62 } };
  if (kind === 'robot')
    return { ...lyingArmJoints, elbow: { x: -9, y: 61 }, wrist: { x: -28, y: 62 } };
  return lyingArmJoints;
}
const arms: Record<AvatarType, { sleeve: string; hand: string; cuff: string }> = {
  human_short: {
    sleeve: 'M-18 45Q-12 44-10 50L-5 56Q-3 61-10 63L-29 63-30 57-13 56-17 51Z',
    hand: 'M-29 58Q-32 56-35 57Q-38 57-38 60Q-38 63-35 63L-29 62Z',
    cuff: 'M-29 57l1 6',
  },
  human_long: {
    sleeve: 'M-18 46Q-11 44-10 51L-6 57Q-4 62-11 65L-31 65-32 60-14 58-17 51Z',
    hand: 'M-31 60Q-34 58-37 59Q-40 60-39 63Q-39 65-36 65L-31 64Z',
    cuff: 'M-31 60l1 5',
  },
  robot: {
    sleeve: 'M-17 44Q-12 43-10 48L-5 57Q-4 63-11 65L-28 65-29 60-13 58-16 51Z',
    hand: 'M-28 61L-34 60Q-37 60-37 62L-36 65-28 64Z',
    cuff: 'M-28 60v5M-11 58l4 3',
  },
  goblin: {
    sleeve: 'M-18 45Q-12 44-9 51L-5 56Q-3 62-11 64L-29 63-30 57-13 56-17 51Z',
    hand: 'M-29 58Q-33 56-36 58Q-39 59-37 62Q-35 64-32 63L-29 62Z',
    cuff: 'M-29 57l1 6',
  },
  scarecrow: {
    sleeve: 'M-19 45Q-12 44-10 51L-6 56Q-4 62-12 64L-29 64-28 62-31 61-29 57-14 56-18 51Z',
    hand: 'M-29 58Q-33 56-36 58L-38 60Q-37 64-33 63L-29 62Z',
    cuff: 'M-29 58l1 4',
  },
};

export function LyingBlanket() {
  return (
    <g data-rest-part="blanket">
      <path
        d="M-18 43Q-10 36 2 40Q15 40 24 47Q34 50 39 61L38 66Q16 69-7 65L-18 61Q-14 53-18 43Z"
        fill="#a3b69b"
        stroke="#758971"
        strokeWidth="1.1"
      />
      <path
        d="M-17 44Q-9 42-5 46L-8 61M25 52q5 3 7 8"
        fill="none"
        stroke="#85997d"
        strokeWidth=".75"
      />
    </g>
  );
}

/** Side-resting anatomy has its own ground, neck and stacked leg contours.
 * Only the established head is oriented on its pillow; no standing body rotates.
 */
export function LyingResidentArt({
  kind,
  layer,
  head,
}: {
  kind: AvatarType;
  layer: 'back' | 'body' | 'front';
  head: ReactNode;
  reading: boolean;
}) {
  const cloth =
    kind === 'goblin'
      ? '#ada2bb'
      : kind === 'human_short'
        ? '#d9b889'
        : kind === 'human_long'
          ? '#9baaa4'
          : kind === 'robot'
            ? '#bbc6b6'
            : '#c2a07a';
  const skin =
    kind === 'goblin'
      ? '#a6b496'
      : kind === 'robot'
        ? '#a9b4a1'
        : kind === 'scarecrow'
          ? '#ddc7a1'
          : '#ead5b6';
  const trousers =
    kind === 'goblin'
      ? '#7f8975'
      : kind === 'robot'
        ? '#a9b4a1'
        : kind === 'scarecrow'
          ? '#9f8b6d'
          : kind === 'human_long'
            ? '#85848d'
            : '#7e898b';
  if (layer === 'back')
    return (
      <g>
        <path
          data-rest-part="contact-shadow"
          d="M-78 65Q-59 61-33 63Q-5 61 19 63L49 64Q58 65 50 68Q18 70-8 68Q-49 71-76 68Z"
          fill="#635b50"
          opacity=".12"
        />
        <path
          data-rest-part="pillow"
          d="M-75 54Q-67 48-53 51L-25 52Q-15 52-11 57L-14 64Q-43 68-72 64Q-78 62-75 54Z"
          fill="#eee4d1"
          stroke="#b5ab98"
          strokeWidth="1.1"
        />
        <path d="M-71 58q3 3 5 2M-20 57l4 3" stroke="#c9beaa" strokeWidth=".7" fill="none" />
        {kind === 'human_long' && (
          <path
            data-rest-part="resting-hair"
            d="M-58 20Q-72 25-73 37Q-75 47-65 53Q-55 58-40 56L-30 54Q-41 52-45 44L-43 28Z"
            fill="#89715f"
            stroke={ink}
            strokeWidth="1.25"
          />
        )}
      </g>
    );
  if (layer === 'front') {
    const arm = arms[kind];
    return (
      <g data-rest-part="near-arm" stroke={ink} strokeWidth="1.05" strokeLinejoin="round">
        <path data-rest-part="pillow-hand" d={arm.hand} fill={skin} />
        <path data-rest-part="sleeve" d={arm.sleeve} fill={cloth} />
        <path
          d={arm.cuff}
          fill="none"
          stroke={kind === 'goblin' ? '#897a94' : ink}
          strokeWidth=".7"
        />
        {kind === 'scarecrow' && (
          <path d="M-37 60l-4 1m4 1-3 2" fill="none" stroke="#bd9f6b" strokeWidth=".85" />
        )}
      </g>
    );
  }
  const art = bodies[kind];
  return (
    <g stroke={ink} strokeWidth="1.2" data-art="side-resting">
      <path data-rest-part="far-leg" d={art.farLeg} fill={trousers} />
      <path data-rest-part="near-legs" d={art.legs} fill={trousers} />
      <path
        d={art.feet}
        fill={kind === 'robot' ? '#a9b4a1' : kind === 'scarecrow' ? '#b19a76' : '#aa997d'}
        strokeWidth="1.05"
      />
      <path data-rest-part="torso" d={art.torso} fill={cloth} strokeWidth="1.35" />
      <path
        d={
          kind === 'robot'
            ? 'M-30 40L-20 40-16 44-20 50-28 48Z'
            : 'M-31 41Q-22 39-17 44L-18 51-25 51Z'
        }
        fill={skin}
        strokeWidth=".9"
      />
      <path
        d={art.seam}
        fill="none"
        stroke={kind === 'goblin' ? '#897a94' : '#8d7c67'}
        strokeWidth=".75"
      />
      {kind === 'goblin' && <path d="M-8 44q3-1 3 2q-1 2-3 0Z" fill="#d9bd90" strokeWidth=".6" />}
      {kind === 'robot' && (
        <>
          <path d="M12 48q3-1 3 2q-1 3-3 1Z" fill="#d5bb8b" strokeWidth=".6" />
          <path d="M-26 43l5 2M31 57l4 2" fill="none" strokeWidth=".8" />
        </>
      )}
      {kind === 'scarecrow' && (
        <>
          <path d="M7 47l8 2-2 8-8-2Z" fill="#a3ad92" strokeWidth=".7" />
          <path d="M46 62l7 1m-8 2 5 3" fill="none" stroke="#bd9f6b" strokeWidth="1" />
        </>
      )}
      <g
        data-rest-part="head"
        transform={`translate(-42 34) rotate(${kind === 'goblin' ? -65 : kind === 'robot' ? -72 : kind === 'scarecrow' ? -66 : -68}) scale(.9)`}
      >
        {head}
      </g>
    </g>
  );
}
