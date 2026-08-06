export type CharacterId = 'chung' | 'noran' | 'jjin' | 'hoba'

export type CharacterDef = {
  id: CharacterId
  name: string
  tagline: string
  hue: number
  scale: number
}

export type NpcDef = {
  id: string
  name: string
  hue: number
  scale: number
  position: [number, number, number]
  danceOffset: number
  lines: string[]
}

export const PLAYABLE: CharacterDef[] = [
  {
    id: 'chung',
    name: '청애호박',
    tagline: '클럽 VIP. 줄기까지 초록.',
    hue: 0.28,
    scale: 1.05,
  },
  {
    id: 'noran',
    name: '노란호박',
    tagline: '네온에 녹는 타입.',
    hue: 0.14,
    scale: 1,
  },
  {
    id: 'jjin',
    name: '찐득이',
    tagline: '묵직한 비트감.',
    hue: 0.32,
    scale: 1.12,
  },
  {
    id: 'hoba',
    name: '호바',
    tagline: '왜 하필 호박인지 아는 애.',
    hue: 0.08,
    scale: 0.95,
  },
]

export const NPCS: NpcDef[] = [
  {
    id: 'dj',
    name: 'DJ 줄기',
    hue: 0.35,
    scale: 0.9,
    position: [-2.4, 0, -1.2],
    danceOffset: 0.4,
    lines: [
      '야… 여기가 그 애호박 나이트다.',
      '전국에 호박나이트만 있는 거, 알지?',
      '오늘은 애호박이 메인이니까 줄기 세워.',
    ],
  },
  {
    id: 'bouncer',
    name: '문지기 껍질',
    hue: 0.22,
    scale: 1.1,
    position: [2.6, 0, 0.2],
    danceOffset: 1.1,
    lines: [
      '입장권? …애호박이면 통과.',
      '칼 들고 온 애들은 다 돌려보냈다.',
      '손 비워. 춤만 춰.',
    ],
  },
  {
    id: 'regular',
    name: '단골 애호박',
    hue: 0.3,
    scale: 0.85,
    position: [0.2, 0, -2.6],
    danceOffset: 2.0,
    lines: [
      '여기 오면 왜인지 기분이 좋아져.',
      '신데렐라 호박마차? 그건 다음에.',
      '지금은 그냥… 비트에 몸을 맡겨.',
    ],
  },
  {
    id: 'newbie',
    name: '신입 애호박',
    hue: 0.18,
    scale: 0.8,
    position: [-3.4, 0, 1.4],
    danceOffset: 1.6,
    lines: [
      '저… 여기가 진짜 나이트예요?',
      '검이랑 방패는 어디에… 아, 없구나.',
      'WASD로 움직이면 되는 거죠?!',
    ],
  },
]

export function getCharacter(id: CharacterId): CharacterDef {
  return PLAYABLE.find((c) => c.id === id) ?? PLAYABLE[0]
}
