import type { AvatarType } from './Resident';
import type { Scene } from './types';
import { GoblinHead, GoblinStandingDrawing } from './GoblinArt';
import { LyingResidentArt } from './LyingResident';

type ArtProps = { kind: AvatarType; scene: Scene; layer: 'back' | 'body' | 'front' };
const ink = '#715b4c',
  skin = '#ead5b6',
  sage = '#a6b496';

// Shared anchors, never a shared body silhouette. Head coordinates match the
// approved C goblin; all fifteen bodies are drawn in their actual pose.
function headPlacement(kind: AvatarType, pose: Exclude<Scene['pose'], 'lying'>) {
  if (pose === 'sitting')
    return kind === 'scarecrow' ? 'translate(-2 8) rotate(-5)' : 'translate(0 6)';
  return kind === 'human_short'
    ? 'rotate(-4 0 17)'
    : kind === 'human_long'
      ? 'rotate(4 0 17)'
      : kind === 'robot'
        ? 'rotate(-3 0 18)'
        : 'rotate(-6 0 18)';
}

function HumanFace({ long = false }: { long?: boolean }) {
  return (
    <g data-part="human-face" strokeLinecap="round">
      <path
        d={long ? 'M-15 6Q-13 5-11 6M11 6Q13 5 15 6' : 'M-16 5Q-14 4-12 5M10 5Q12 4 14 5'}
        fill="none"
        stroke="#c8877b"
        strokeWidth="2.4"
        opacity=".22"
      />
      <path
        d={
          long
            ? 'M-9-1.8C-7.5-3.4-6.5-1.8-6.7.1C-6.7 2-9.2 2-9.3.1Q-9.5-1-9-1.8Z M6-2.4C7.5-4 8.6-2.3 8.4-.4C8.4 1.6 6 1.8 5.8-.2Q5.6-1.4 6-2.4Z'
            : 'M-10-2C-8.5-3.5-7.4-2-7.6 0C-7.5 2-10 2.1-10.2.2Q-10.4-1.2-10-2Z M5-2.6C6.5-4 7.5-2.5 7.3-.5C7.3 1.4 4.9 1.5 4.8-.3Q4.6-1.6 5-2.6Z'
        }
        fill="#655440"
      />
      <path
        d={long ? 'M.6 3.4l1 .7' : 'M-1 3l1 .8'}
        fill="none"
        stroke="#b38b70"
        strokeWidth=".7"
      />
      <path
        d={long ? 'M-1.2 8.2Q2 12.2 5.2 8.1' : 'M-2.4 7.6Q.5 11.7 3.8 7.5'}
        fill="none"
        stroke="#a46f61"
        strokeWidth="1.2"
      />
    </g>
  );
}

function Head({
  kind,
  back = false,
  resting = false,
}: {
  kind: AvatarType;
  back?: boolean;
  resting?: boolean;
}) {
  if (back)
    return kind === 'human_long' ? (
      <path
        d="M-18-13C-12-27 12-27 20-12Q25-1 20 15Q18 26 21 36Q16 41 11 34L5 29-7 31Q-15 38-21 33Q-18 22-21 12Q-25-3-18-13Z"
        fill="#89715f"
        stroke={ink}
        strokeWidth="1.35"
      />
    ) : null;
  if (kind === 'goblin') return <GoblinHead resting={resting} />;
  if (kind === 'human_short')
    return (
      <g stroke={ink} strokeWidth="1.35">
        <path
          d="M-20-8Q-16-22 2-20Q20-21 22-5Q24 5 18 13Q12 20 1 20Q-11 20-18 12Q-24 5-20-8Z"
          fill={skin}
        />
        <path
          d="M-20 0Q-24-5-21-12Q-24-17-16-18Q-13-25-5-22Q1-26 6-22Q17-25 22-16Q26-10 22-2L18 2Q14-1 13-8Q6-3 0-8Q-6-2-12-5L-16 2Z"
          fill="#87705a"
        />
        <path d="M-18-11q4-3 7-2M7-17l4 3" fill="none" stroke="#a48a6d" strokeWidth=".7" />
        <HumanFace />
      </g>
    );
  if (kind === 'human_long')
    return (
      <g stroke={ink} strokeWidth="1.3">
        <path
          d="M-19 2Q-24 0-24 5Q-23 10-18 9Z M18 1Q23-1 24 4Q24 9 19 9Z"
          fill={skin}
          strokeWidth=".9"
        />
        <path
          d="M-18-8Q-15-22 1-20Q18-20 20-5Q22 5 16 13Q9 20 0 20Q-11 20-17 12Q-22 3-18-8Z"
          fill={skin}
        />
        <path
          d="M-21-2C-23-18-10-25 1-24C17-24 24-13 22-2Q21 4 19 7L17 3Q18-7 11-13Q5-17 1-16Q-5-7-16-5L-18 7-21 10Z"
          fill="#89715f"
        />
        <path
          d="M-19-3Q-21 5-18 17L-16 22Q-20 20-21 15Q-24 5-21-3Z M18-4Q22 4 18 17L15 22Q19 22 21 16Q24 5 21-3Z"
          fill="#89715f"
          strokeWidth=".85"
        />
        <path d="M-16-11q4-7 11-8M17 4q1 7-1 11" fill="none" stroke="#b09a7e" strokeWidth=".65" />
        <HumanFace long />
      </g>
    );
  if (kind === 'robot')
    return (
      <g stroke={ink} strokeWidth="1.35">
        <path d="M-8-18l-2-8" fill="none" />
        <path d="M-13-29q4-3 7 0q1 4-3 5q-4-1-4-5Z" fill="#d5bb8b" />
        <path
          d="M-23-9Q-24-20-12-21L12-20Q24-19 24-7L22 13Q21 21 11 22L-13 21Q-24 20-24 10Z"
          fill="#bbc6b6"
        />
        <path
          d="M-18-7Q-17-13-10-13L11-12Q18-12 18-5L16 9Q15 14 8 15L-10 14Q-18 13-18 5Z"
          fill="#e0ddc8"
          strokeWidth=".8"
        />
        <path
          d="M-10-3q4-2 4 2q0 4-3 4q-3-1-1-6ZM5-4q4-1 4 3q0 4-3 3q-3-1-1-6Z"
          fill="#655440"
          stroke="none"
        />
        <path d="M-1 9l4-.5" fill="none" strokeWidth=".8" />
        <path d="M-27-3l3-.5v10l-4-1ZM24-1l4 1-1 8-4 1" fill="#a2afa0" strokeWidth="1" />
      </g>
    );
  return (
    <g stroke={ink} strokeWidth="1.25">
      <path d="M-18-8Q-9-17 7-13Q20-10 19 4L17 16Q9 25-3 23L-16 17Q-22 8-18-8Z" fill="#ddc7a1" />
      <path
        d="M-20 4l-6 2m7 3-5 4m43-9 6 2m-7 2 5 5"
        fill="none"
        stroke="#b59b6a"
        strokeWidth="1"
      />
      <path d="M-25-8Q-20-13-21-23Q-22-31-13-29L0-21Q10-24 16-19L22-8Z" fill="#a3ad92" />
      <path d="M-21-21Q-32-24-33-17Q-31-12-24-15" fill="#a3ad92" />
      <path d="M-33-7Q-15-14 4-10L28-7Q34-2 20 1L2-1Q-15 4-32 0Z" fill="#a3ad92" />
      <path
        d="M-10 5q-2-3 1-4q4-1 4 3q-1 4-5 1ZM6 3q0-4 3-3q3 1 2 4q-1 3-5-1Z"
        fill="#655440"
        stroke="none"
      />
      <path d="M0 8l2 2M-2 15q3 1 6-1M-13 12l2 1" fill="none" strokeWidth=".75" />
    </g>
  );
}

// Standing/sitting silhouettes are preserved. Side-resting anatomy lives in LyingResident.
const bodies: Record<
  AvatarType,
  Record<
    Exclude<Scene['pose'], 'lying'>,
    { legs: string; feet: string; torso: string; hands: string; seams: string }
  >
> = {
  human_short: {
    standing: {
      legs: 'M-11 44L-2 45-3 59-7 64-13 62-12 54Z M3 45L12 44 13 56 17 62 10 65 5 59Z',
      feet: 'M-13 60Q-8 59-6 63L-7 66-19 66Q-22 63-17 62Z M10 61Q15 60 16 63L21 65Q21 68 10 67Z',
      torso:
        'M-7 18Q-16 18-20 25L-24 34-23 42-17 43-13 32-14 47Q-3 52 12 48L15 45 12 32 18 40 23 38Q26 34 21 27L13 20 6 18Z',
      hands: 'M-23 39L-17 40-17 45Q-19 50-23 46L-25 43Z M18 37L23 36 25 40Q25 44 21 44L18 41Z',
      seams: 'M-7 20q5 6 12 1M-23 38l6 2M18 36l5-1M-10 45l5 1',
    },
    sitting: {
      legs: 'M-13 45Q-24 45-25 52L-15 57-15 62-7 63-1 50Z M3 47Q20 44 25 51L24 60 15 63 12 55 2 56Z',
      feet: 'M-16 59L-8 60-6 65Q-17 68-23 64Q-24 61-16 59Z M17 60L24 58 29 62Q30 67 18 66Z',
      torso:
        'M-7 24Q-16 25-20 32L-25 42-21 48-15 44-12 37-14 49Q-1 56 15 51L17 47 13 36 20 44 25 40Q26 34 19 28L8 24Z',
      hands: 'M-22 44L-16 43-14 47Q-15 52-20 51L-24 48Z M20 40L25 39 27 43Q26 48 22 47L19 44Z',
      seams: 'M-6 26q5 5 12 0M-23 43l7-1M20 40l4-2M-9 48l5 1',
    },
  },
  human_long: {
    standing: {
      legs: 'M-10 45L-1 46-2 58-5 64-12 63-11 55Z M4 45L12 44 14 56 12 64 5 64 5 56Z',
      feet: 'M-12 61L-5 61-3 65Q-8 68-17 66Q-20 63-12 61Z M6 62L12 61 18 64Q20 68 7 67Z',
      torso:
        'M-8 18Q-18 21-19 30L-22 40-17 43-12 34-13 49Q0 54 14 50L16 46 12 33 18 42 23 39 21 30Q18 21 8 19Z',
      hands: 'M-21 38L-16 40-16 45Q-19 49-22 45L-24 42Z M18 39L23 37 25 41Q24 46 20 45L18 43Z',
      seams: 'M-8 21l8 7 7-6M-21 38l5 2M18 38l5-1M-9 47q7 2 13 1',
    },
    sitting: {
      legs: 'M-9 48Q-23 43-27 51L-23 59-13 61-6 55 0 52Z M3 49Q17 46 21 52L17 61 9 62 9 55 1 57Z',
      feet: 'M-25 56Q-20 56-17 60L-19 65Q-31 66-31 62Z M10 59L18 58 23 63Q23 67 10 66Z',
      torso:
        'M-8 24Q-18 27-20 36L-22 44-17 47-12 38-13 49Q0 57 16 52L17 47 13 38 20 46 25 43Q24 30 10 25Z',
      hands: 'M-21 43L-16 44-13 48Q-15 52-19 50L-23 47Z M20 42L25 41 27 45Q25 50 22 48Z',
      seams: 'M-7 26l8 7 6-6M-21 43l5 1M20 42l5-1M-8 49l8 1',
    },
  },
  robot: {
    standing: {
      legs: 'M-12 41L-5 41-4 50-8 60-13 59-11 50Z M6 41L12 42 11 52 15 59 9 62 5 53Z',
      feet: 'M-14 57Q-7 56-5 61L-6 66-18 65Q-22 61-14 57Z M9 58Q15 57 18 62L20 65Q14 68 7 65Z',
      torso: 'M-11 19Q-18 18-19 25L-19 37Q-18 46-9 47L9 48Q18 47 19 39L18 26Q17 19 8 19Z',
      hands: 'M-22 27L-17 29-21 39-24 40Q-28 37-25 33Z M18 27L23 26 26 34 23 37 19 34Z',
      seams: 'M-11 42l7 1M7 43l6 1',
    },
    sitting: {
      legs: 'M-10 44L-20 47-23 56-17 59-13 52-5 51Z M5 46L18 46 22 54 18 59 13 53 6 54Z',
      feet: 'M-23 54Q-18 52-15 58L-15 64-29 64Q-31 60-23 54Z M17 55Q23 54 27 59L28 64 16 65Z',
      torso: 'M-11 25Q-19 25-20 33L-18 45Q-16 53-8 53L10 53Q18 51 18 43L17 32Q16 25 8 25Z',
      hands: 'M-20 33L-17 35-22 43-25 43Q-28 40-24 36Z M17 33L21 32 25 40 23 43 19 41Z',
      seams: 'M-11 48l7 1M7 49l6-.5',
    },
  },
  goblin: {
    standing: { legs: '', feet: '', torso: '', hands: '', seams: '' }, // Exact approved drawing below.
    sitting: {
      legs: 'M-10 46Q-20 42-26 50L-22 57-17 61-10 58-8 53-2 52Z M3 47Q17 44 23 50L20 59 12 61 10 54 2 55Z',
      feet: 'M-23 56Q-19 55-16 60L-17 65-28 65Q-32 61-23 56Z M12 58Q18 56 20 61L25 64Q26 67 13 66Z',
      torso:
        'M-7 24Q-16 25-19 32L-24 42-19 46-13 38-14 48-10 52-3 51 7 54 16 50 13 38 18 42 18 45 24 44 27 39Q25 33 20 30L11 25 5 24Z',
      hands: 'M-23 42L-18 43-16 47Q-18 52-22 49L-25 46Z M18 42Q21 39 24 42L24 46Q22 49 19 46Z',
      seams: 'M-8 25L-2 31 2 29 6 31 10 25M-24 41l6 2M19 41l5 2M-10 48l5 1',
    },
  },
  scarecrow: {
    standing: {
      legs: 'M-12 43L-4 44-5 55-10 63-16 60-11 53Z M3 44L11 43 12 54 16 62 8 64 4 56Z',
      feet: 'M-16 58L-8 61-11 65-19 65-22 62Z M8 60L15 58 19 63 16 66 8 65Z',
      torso:
        'M-8 17Q-19 17-23 26L-27 38-22 43-16 35-17 46-12 50-5 48 2 52 10 49 18 50 17 43 14 33 21 41 27 37 24 28Q20 20 8 18Z',
      hands: 'M-26 36L-21 38-21 43Q-23 47-27 44L-29 40Z M21 37L26 35 29 40Q29 45 24 44L21 41Z',
      seams: 'M-8 20l7 6 8-5M-26 36l6 3M21 36l5-2M-11 45l4 1',
    },
    sitting: {
      legs: 'M-12 46Q-24 43-28 51L-24 60-17 61-11 53-3 53Z M4 46Q17 45 22 51L20 60 12 63 11 55 3 56Z',
      feet: 'M-26 56L-18 59-20 65-29 64-32 61Z M12 59L20 57 25 62 23 66 12 65Z',
      torso:
        'M-8 23Q-18 24-23 32L-27 42-21 48-15 39-17 48-12 53-4 51 2 55 10 52 18 52 17 46 14 39 22 47 28 42Q25 30 11 25Z',
      hands: 'M-25 41L-20 43-17 47Q-18 52-22 50L-27 47Z M22 42L27 40 30 45Q29 50 25 48Z',
      seams: 'M-8 26l7 6 8-5M-26 42l6 2M23 42l4-2M-11 49l5 1',
    },
  },
};

export function ResidentArt({ kind, scene, layer }: ArtProps) {
  if (scene.pose === 'lying')
    return (
      <LyingResidentArt
        kind={kind}
        layer={layer}
        head={<Head kind={kind} resting />}
        reading={scene.decorations.includes('book')}
      />
    );
  const pose = scene.pose;
  const reading = scene.decorations.includes('book');
  const head = headPlacement(kind, pose);
  const cloth =
    kind === 'human_short'
      ? '#d9b889'
      : kind === 'human_long'
        ? '#9baaa4'
        : kind === 'robot'
          ? '#bbc6b6'
          : kind === 'goblin'
            ? '#ada2bb'
            : '#c2a07a';
  const hand =
    kind === 'goblin'
      ? sage
      : kind === 'robot'
        ? '#a9b4a1'
        : kind === 'scarecrow'
          ? '#ddc7a1'
          : skin;
  if (layer === 'back')
    return (
      <g transform={head}>
        <Head kind={kind} back />
      </g>
    );
  // Foreground forearms rest above the blanket and meet the common book anchors.
  // No standing goblin path is replaced: its approved bent arm already meets a book.
  if (layer === 'front') {
    return reading ? (
      <g stroke={ink} strokeWidth="1.05">
        <path
          d={
            pose === 'sitting'
              ? 'M-21 39Q-23 49-10 51L-6 47-15 40Z M21 38Q28 48 15 53L11 48 16 40Z'
              : 'M-21 32Q-25 42-9 46L-6 41-14 33Z M21 31Q29 41 15 48L11 42 16 33Z'
          }
          fill={cloth}
        />
        <path
          d={
            pose === 'sitting'
              ? 'M-10 47q4-2 5 2q0 4-4 4l-3-3Z M11 48q4-2 5 1q1 4-3 4l-3-2Z'
              : 'M-10 41q4-2 5 2q0 4-4 4l-3-3Z M11 42q4-2 5 1q1 4-3 4l-3-2Z'
          }
          fill={hand}
        />
      </g>
    ) : null;
  }
  if (kind === 'goblin' && pose === 'standing')
    return <GoblinStandingDrawing face="C" study={false} />;
  const art = bodies[kind][pose];
  return (
    <g stroke={ink} strokeWidth="1.2" data-art="storybook">
      <path
        d={art.legs}
        fill={
          kind === 'robot'
            ? '#a9b4a1'
            : kind === 'goblin'
              ? '#7f8975'
              : kind === 'scarecrow'
                ? '#9f8b6d'
                : kind === 'human_long'
                  ? '#85848d'
                  : '#7e898b'
        }
      />
      <path
        d={art.feet}
        fill={kind === 'robot' ? '#a9b4a1' : kind === 'scarecrow' ? '#b19a76' : '#aa997d'}
        strokeWidth="1.05"
      />
      {!reading && <path d={art.hands} fill={hand} strokeWidth="1" />}
      <path d={art.torso} fill={cloth} strokeWidth="1.35" />
      <path
        d={art.seams}
        fill="none"
        stroke={kind === 'goblin' ? '#897a94' : '#8d7c67'}
        strokeWidth=".75"
      />
      {kind === 'robot' && (
        <>
          <path
            d={pose === 'sitting' ? 'M10 33q3-1 3 2q-1 3-3 1Z' : 'M10 27q3-1 3 2q-1 3-3 1Z'}
            fill="#d5bb8b"
            strokeWidth=".6"
          />
          <path
            d={pose === 'sitting' ? 'M-23 38l3 2M19 39l3 1' : 'M-24 33l3 1M21 31l3 1'}
            fill="none"
            strokeWidth=".85"
          />
        </>
      )}
      {kind === 'goblin' && <path d="M3 35q3-1 3 2q-1 2-3 0Z" fill="#d9bd90" strokeWidth=".6" />}
      {kind === 'scarecrow' && (
        <>
          <path
            d={pose === 'sitting' ? 'M4 39l8-1 2 8-9 2Z' : 'M4 33l8-1 2 8-9 2Z'}
            fill="#a3ad92"
            strokeWidth=".7"
          />
          <path
            d={
              pose === 'sitting'
                ? 'M-29 61l-5 2m8-1-1 4m48-4 5 2M-27 45l-5 1m60-1 5 2'
                : 'M-20 62l-5 2m8-1-1 4m34-5 5 2M-28 40l-5 1m61-1 5 1'
            }
            stroke="#bd9f6b"
            fill="none"
            strokeWidth="1"
          />
        </>
      )}
      <g transform={head}>
        <Head kind={kind} />
      </g>
    </g>
  );
}
