import type { Scene } from './types';
import { t } from './i18n';
import { ResidentArt } from './ResidentShape';
import { LyingBlanket } from './LyingResident';

export const avatars = ['human_short', 'human_long', 'robot', 'goblin', 'scarecrow'] as const;
export type AvatarType = (typeof avatars)[number];
export const avatarNames: Record<AvatarType, string> = {
  human_short: '短发小人',
  human_long: '长发小人',
  robot: '小机器人',
  goblin: '小哥布林',
  scarecrow: '稻草人',
};
export function safeAvatar(value?: string): AvatarType {
  return avatars.includes(value as AvatarType) ? (value as AvatarType) : 'human_short';
}

// Shared scene anchors and prop layers; bodies have distinct per-kind curves.
// Lying has its own torso/limbs, never a rotated standing figure.
export function Resident({ avatarType, scene }: { avatarType?: string; scene: Scene }) {
  const kind = safeAvatar(avatarType),
    lying = scene.pose === 'lying',
    sitting = scene.pose === 'sitting';
  const has = (item: string) => scene.decorations.includes(item as never);
  return (
    <g
      data-avatar={kind}
      data-pose={scene.pose}
      className="resident"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {sitting && has('chair') && (
        <g fill="none" stroke="#7d6752" strokeWidth="1.8">
          <path d="M-26 30v27h49V30m-49 22h49m-44 5v9m39-9v9" />
        </g>
      )}
      {!lying && !(kind === 'goblin' && scene.pose === 'standing') && (
        <ellipse cx={1} cy={65} rx={sitting ? 27 : 23} ry="3.5" fill="#424e52" opacity=".12" />
      )}
      <ResidentArt kind={kind} scene={scene} layer="back" />
      <ResidentArt kind={kind} scene={scene} layer="body" />
      {has('blanket') && lying ? (
        <LyingBlanket />
      ) : (
        has('blanket') && (
          <path
            d={
              sitting
                ? 'M-22 49Q0 44 23 49L26 65Q1 60-26 65Z'
                : 'M-21 49Q0 45 21 49L25 65Q0 61-25 65Z'
            }
            fill="#a3b69b"
            stroke="#758971"
            strokeWidth="1.1"
          />
        )
      )}
      <ResidentArt kind={kind} scene={scene} layer="front" />
      {has('book') && (
        <g
          data-rest-prop={lying ? 'book' : undefined}
          transform={
            lying ? 'translate(0 52) rotate(10)' : sitting ? 'translate(4 47)' : 'translate(4 42)'
          }
        >
          <path
            d="M-10-3L0 0 11-4v15L0 15-10 11Z"
            fill="#eee4d1"
            stroke="#646d64"
            strokeWidth="1.7"
          />
          <path d="M0 0v15" stroke="#646d64" strokeWidth="1" />
        </g>
      )}
      {has('noodles') && (
        <g
          data-rest-prop={lying ? 'noodles' : undefined}
          transform={lying ? 'translate(18 78)' : 'translate(43 49)'}
        >
          <path
            d="M-13 0h26q-2 17-13 17T-13 0Z"
            fill="#f4ebdd"
            stroke="#8b6357"
            strokeWidth="1.1"
          />
          <path
            d="M-6-5q-4-5 0-10m9 10q-4-5 0-10M3-1l14-14"
            fill="none"
            stroke="#8b6357"
            strokeWidth="1.5"
          />
        </g>
      )}
      {has('tennis') && (
        <g
          data-rest-prop={lying ? 'tennis' : undefined}
          transform={lying ? 'translate(-82 78) rotate(-20)' : 'translate(-40 43) rotate(-25)'}
          fill="none"
          stroke="#687967"
        >
          <ellipse cy="-12" rx="8" ry="12" strokeWidth="2.4" />
          <path d="M0 0v19m-6-36h12m-13 7h14m-10-12v20m6-20v20" strokeWidth="1.4" />
        </g>
      )}
    </g>
  );
}

export function ResidentPreview({
  avatarType,
  scene,
  label,
  portrait = false,
}: {
  avatarType?: string;
  scene: Scene;
  label?: string;
  portrait?: boolean;
}) {
  return (
    <svg
      viewBox={
        portrait
          ? '-47 -35 94 107'
          : scene.pose === 'lying'
            ? '-100 -18 200 118'
            : '-87 -38 174 118'
      }
      className="resident-preview"
      role="img"
      aria-label={label ?? t(avatarNames[safeAvatar(avatarType)])}
    >
      <Resident avatarType={avatarType} scene={scene} />
    </svg>
  );
}
