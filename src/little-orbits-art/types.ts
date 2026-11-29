// Minimal public rendering contract from frontend/types.ts, not the product's API types.
export type Scene = {
  pose: 'standing' | 'sitting' | 'lying';
  light: 'warm' | 'off';
  decorations: ('lamp' | 'tree' | 'chair' | 'blanket' | 'noodles' | 'tennis' | 'book')[];
  theme: 'apricot' | 'lavender';
};
