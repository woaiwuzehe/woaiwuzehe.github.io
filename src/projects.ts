// Add only verified public deployment/source URLs here.
export const littleOrbitsLinks:{appUrl?:string;sourceUrl?:string}={sourceUrl:'https://github.com/woaiwuzehe/little-orbits'};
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
  sourceUrl?: string;
  conceptImage?: {src:string;alt:string;width:number;height:number;caption?:string|{text:string;href?:string}[];credits?:string};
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
  sourceUrl: 'https://github.com/woaiwuzehe/movie2song',
  summary: 'Matching film scenes to songs by story and mood.',
  illustrationAlt: 'Movie2Song — isometric miniature screening stage with one cinema screen and two vinyl records.',
});
Object.assign(catalog[0], {
  title: 'DesignRepair', year:'2026', type: 'Post-training / Research',
  sourceUrl: 'https://github.com/woaiwuzehe/designrepair',
  illustration: 6,
  summary: 'Training a model to make precise SVG edits.',
  illustrationAlt: 'DesignRepair — isometric drawing workbench with a thin base, vector shapes and a stylus editing a selected control point.',
});
export const projectUrl = (project: Project) => `/projects/${project.slug}`;
catalog[0].conceptImage={src:'/images/projects/designrepair-concept.jpg',alt:'Historical visual collage of Sketchpad, a light-pen diagram and face-drawing components beside patterned paper.',width:2400,height:1051,caption:[{text:'Visual references: Ivan Sutherland’s '},{text:'Sketchpad',href:'https://computerhistory.org/blog/the-remarkable-ivan-sutherland/'},{text:' and drawings from his '},{text:'1963 dissertation',href:'https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-574.html'},{text:', exploring direct interaction with editable geometry.'}]};
catalog[3].conceptImage={src:'/images/projects/movie2song-concept.jpg',alt:'Historical visual collage of cinema audiences, a portable cassette player and an Angela Mia sheet-music advertisement.',width:2400,height:1051,caption:[{text:'Cinema audiences, a portable cassette player, and an '},{text:'“Angela Mia” advertisement from Street Angel (1928)',href:'https://blogs.loc.gov/now-see-hear/2023/05/behind-the-scenes-scoring-a-silent-feature-with-jon-mirsalis/'},{text:' bring together watching, listening, and music written for film.'}]};
catalog[4].conceptImage={src:'/images/projects/littleorbits-concept.jpg',alt:'Historical visual collage of the Voyager Golden Record cover and its engraved message-reading diagrams.',width:2400,height:951,caption:[{text:'Visual reference: the '},{text:'Voyager Golden Record cover',href:'https://science.nasa.gov/mission/voyager/golden-record-cover/'},{text:', with instructions for reading a message sent beyond Earth.'}]};
catalog[1].conceptImage={src:'/images/projects/goalmode-concept.jpg',alt:'Historical visual collage of handwritten notebook pages, a wired device and marbled paper.',width:2400,height:1051,caption:[{text:'Visual reference: W. Ross Ashby’s '},{text:'notebook, pp. 2521–2522',href:'https://ashby.info/journal/page/2521.html'},{text:', considering how computing machines might work as a homeostat.'}]};
Object.assign(catalog[1], {title:'Goal Mode',sourceUrl:'https://github.com/woaiwuzehe/goal-mode',year:'2026',type:'Agent Engineering / Developer Tools',summary:'A coding-agent runtime with goal controls and completion checks.',illustration:7,illustrationAlt:'Goal Mode — an isometric retro terminal on a connected stand and thin base, with task records and illustrated pause and resume keys.'});
Object.assign(catalog[4], {
  title: 'Little Orbits', year: '2026', type: 'AI / Full-stack', sourceUrl:littleOrbitsLinks.sourceUrl,
  summary: 'A shared space for two people to post how they’re doing.', illustration: 5,
  illustrationAlt: 'Little Orbits — two solid miniature planets hovering above a thin isometric reference grid, with pale shadows and a shared orbit.',
});

// Stable slugs identify projects; this list controls public display order only.
const motion:Project={...catalog[2],slug:'future-project-05',title:'Design into Motion',summary:'Replaying robotic workflows to see what incomplete logs can verify.',illustration:8,illustrationAlt:'Design into Motion — conceptual isometric studies of a jointed robotic arm and a separate curved soft actuator on a thin display base.',published:true,placeholder:false,year:'2024',type:'Robotics / Research'};
export const projects: Project[] = [catalog[0],catalog[1],catalog[4],catalog[3],motion].filter(project=>project.published);
export const unpublishedProjects = catalog.filter(project=>!project.published);
// Keep the fifth project's existing URL distinct from Little Orbits' project-05.
export const projectSlots:Project[]=[...projects];
projectSlots[4].conceptImage={src:'/images/projects/designintomotion-concept.jpg',alt:'Historical visual collage of control apparatus, machine operation and mechanical diagrams beside patterned paper.',width:2400,height:1051,caption:'Visual references bring together early control apparatus, machine operation, and mechanical diagrams to frame the relationship between instructions and physical movement.'};
// Retained for any future collage-only entries.
export const collageProjects=projectSlots.filter(project=>project.placeholder&&project.conceptImage);
