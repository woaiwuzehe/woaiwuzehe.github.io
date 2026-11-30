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
  mapSlot: number;
  published: boolean;
  placeholder?: boolean;
  conceptImage?: {src:string;alt:string;width:number;height:number;caption?:string;credits?:string};
}
const coordinates = ['32.08 / 14.62','68.42 / 28.16','26.54 / 65.80','67.20 / 74.38','48.12 / 52.06'];
const patterns = ['1010011011001010','1100101001011010','0110100110100101','1001101001101100','0101110010010110'];
export const projectNumber = (index: number) => String(index + 1).padStart(2,'0');
const catalog: Project[] = coordinates.map((coordinate,index) => {
  const number=projectNumber(index);
  return { slug:`project-${number}`,title:`Project ${number}`,coordinate,
    summary:'I haven’t added a write-up for this project yet.',illustration:index,
    illustrationAlt:`Project ${number} — conceptual isometric placeholder illustration.`,
    tapePattern:patterns[index],mapSlot:index,published:index!==2,
  };
});
Object.assign(catalog[3], {
  title: 'Movie2Song', year: '2026', type: 'AI / Retrieval',
  summary: 'Matching film scenes to songs by story and mood.',
  illustrationAlt: 'Movie2Song — isometric miniature screening stage with one cinema screen and two vinyl records.',
});
Object.assign(catalog[0], {
  title: 'DesignRepair', year:'2026', type: 'Post-training / Research',
  illustration: 6,
  summary: 'Training a model to make precise SVG edits.',
  illustrationAlt: 'DesignRepair — isometric drawing workbench with a thin base, vector shapes and a stylus editing a selected control point.',
});
export const projectUrl = (project: Project) => `/projects/${project.slug}`;
catalog[0].conceptImage={src:'/images/projects/designrepair-concept.jpg',alt:'Concept collage of computer graphics, a light pen and face-drawing components.',width:2400,height:1350,caption:'Concept collage'};
catalog[3].conceptImage={src:'/images/projects/movie2song-concept.jpg',alt:'Concept collage of a cassette player, cinema audience, sheet music and a patterned background.',width:2400,height:1350,caption:'Concept collage'};
catalog[4].conceptImage={src:'/images/projects/littleorbits-concept.jpg',alt:'Concept collage of a golden record, engraved diagrams and a geometric pattern.',width:2400,height:1350,caption:'Concept collage'};
catalog[1].conceptImage={src:'/images/projects/goalmode-concept.jpg',alt:'Concept collage of handwritten instructions, a wired device and marbled patterns.',width:2400,height:1350,caption:'Concept collage'};
Object.assign(catalog[1], {title:'Goal Mode',year:'2026',type:'Agent Engineering / Developer Tools',summary:'A coding-agent runtime with goal controls and completion checks.',illustration:7,illustrationAlt:'Goal Mode — an isometric retro terminal on a connected stand and thin base, with task records and illustrated pause and resume keys.'});
Object.assign(catalog[4], {
  title: 'Little Orbits', year: '2026', type: 'AI / Full-stack',
  summary: 'A shared space for two people to post how they’re doing.', illustration: 5,
  illustrationAlt: 'Little Orbits — two solid miniature planets hovering above a thin isometric reference grid, with pale shadows and a shared orbit.',
});

// Stable slugs identify projects; this list controls public display order only.
export const projects: Project[] = [catalog[0],catalog[1],catalog[4],catalog[3]].filter(project=>project.published);
export const unpublishedProjects = catalog.filter(project=>!project.published);
// A display-only fifth slot: deliberately distinct from Little Orbits' project-05 URL.
export const projectSlots:Project[]=[...projects,{...catalog[2],slug:'future-project-05',title:'Design into Motion',summary:'Robotic fabrication and soft actuation',illustration:8,illustrationAlt:'Design into Motion — conceptual isometric studies of a jointed robotic arm and a separate curved soft actuator on a thin display base.',placeholder:true,year:undefined,type:undefined}];
