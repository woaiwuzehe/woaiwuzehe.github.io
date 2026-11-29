export interface Project {
  slug: string;
  title: string;
  coordinate: string;
  summary: string;
  year?: string;
  type?: string;
  illustration: number;
  illustrationAlt: string;
  tapePattern: string;
}
const coordinates = ['32.08 / 14.62','68.42 / 28.16','26.54 / 65.80','67.20 / 74.38','48.12 / 52.06'];
const patterns = ['1010011011001010','1100101001011010','0110100110100101','1001101001101100','0101110010010110'];
export const projectNumber = (index: number) => String(index + 1).padStart(2,'0');
export const projects: Project[] = coordinates.map((coordinate,index) => {
  const number=projectNumber(index);
  return { slug:`project-${number}`,title:`Project ${number}`,coordinate,
    summary:'Project details coming soon.',illustration:index,
    illustrationAlt:`Project ${number} — conceptual isometric placeholder illustration.`,
    tapePattern:patterns[index],
  };
});
Object.assign(projects[3], {
  title: 'Movie2Song', year: '2026', type: 'AI / Retrieval',
  summary: 'Two songs. One scene.',
  illustrationAlt: 'Movie2Song — isometric miniature screening stage with one cinema screen and two vinyl records.',
});
Object.assign(projects[0], {
  title: 'DesignRepair', type: 'Post-training / Research',
  illustration: 6,
  summary: 'A post-training study of reliable SVG editing.',
  illustrationAlt: 'DesignRepair — isometric SVG editing artboard with a selected rectangle, its previous position, movement arrow and measured spacing.',
});
export const projectUrl = (project: Project) => `/projects/${project.slug}`;
Object.assign(projects[1], {title:'Goal Mode',year:'2026',type:'Agent Engineering / Developer Tools',summary:'An interruptible coding agent with evidence-checked completion.',illustration:7,illustrationAlt:'Goal Mode — an isometric task tape connecting execution nodes to a versioned test-evidence gate.'});
Object.assign(projects[4], {
  title: 'Little Orbits', year: '2026', type: 'Full-stack / AI',
  summary: 'A small world for staying close.', illustration: 5,
  illustrationAlt: 'Little Orbits — two solid miniature planets hovering above a thin isometric reference grid, with pale shadows and a shared orbit.',
});
