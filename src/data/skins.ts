export type Condition = 'FN' | 'MW' | 'FT' | 'WW' | 'BS';

export const CONDITION_MAP: Record<Condition, string> = {
  FN: 'Factory New',
  MW: 'Minimal Wear',
  FT: 'Field-Tested',
  WW: 'Well-Worn',
  BS: 'Battle-Scarred',
};

export type SkinData = {
  id: string;
  name: string;
  condition: Condition;
  colorHex: string;
  marketHashName: string;
};

const skinGroups = [
  {
    color: '#8cb1d7', // Light Blue
    names: [
      'Five-SeveN | Midnight Paintover',
      'Negev | Wall Bang',
      'Desert Eagle | Tilted',
      'MP5-SD | Neon Squeezer',
      'M4A1-S | Wash me plz',
      'P90 | Wash me',
    ],
  },
  {
    color: '#21568c', // Dark Blue
    names: [
      'Glock-18 | Teal Graf',
      'Galil AR | Metallic Squeezer',
      'Nova | Wurst Hölle',
      'MAC-10 | Pipsqueak',
    ],
  },
  {
    color: '#652d83', // Purple
    names: [
      'XM1014 | Monster Melt',
      'Dual Berettas | Sweet Little Angels',
      'AUG | Eye of Zapems',
    ],
  },
  {
    color: '#db61c3', // Pink
    names: [
      'Zeus x27 | Dragon Snore',
      'AWP | Crakow!',
    ],
  },
  {
    color: '#ce1507', // Red
    names: [
      'AK-47 | B the Monster',
    ],
  },
];

const conditions: Condition[] = ['FN', 'MW', 'FT', 'WW', 'BS'];

export const ALL_SKINS: SkinData[] = skinGroups.flatMap((group) =>
  group.names.flatMap((name) =>
    conditions.map((cond) => ({
      id: `${name} ${cond}`,
      name: `${name} ${cond}`,
      condition: cond,
      colorHex: group.color,
      marketHashName: `${name} (${CONDITION_MAP[cond]})`,
    }))
  )
);
