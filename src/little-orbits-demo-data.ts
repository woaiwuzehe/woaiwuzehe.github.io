import type { Scene } from './little-orbits-art/types';
const friendName='Vicky';
export const demoText={
  title:'Little Orbits',subtitle:`Updates from you and ${friendName}`,
  notice:'Demo · Fictional updates',presetNotice:'Preset suggestions · no live Jev call.',
  privacy:'Changes stay in this browser tab. No private space, invitation or paid API is used. This demo does not test server synchronization or permissions.',
  steps:['Write an update.','Adjust the scene.','Send a satellite.'],
  initialText:'Taking a quiet moment with a book.',
  friendText:'Made myself a bowl of noodles. Taking the evening slowly.',
  friendName,name:'You',time:'Fictional update · just for this demo',
};
// Illustrative fixtures derived from backend/jev.py questions() and backend/mapper.py.
// They are NOT saved model outputs. No input is submitted for inference.
export const demoPresets:[{id:string;label:string;text:string;fields:Record<string,string>;scene:Scene},...{id:string;label:string;text:string;fields:Record<string,string>;scene:Scene}[]]=[
  {id:'reading',label:'Reading',text:'I don’t feel like tennis today. I just want to read.',fields:{wants_exercise:'no',wants_reading:'yes',wants_company:'unknown'},scene:{pose:'standing',light:'off',theme:'apricot',decorations:['tree','book']}},
  {id:'rest',label:'Resting',text:'I’m tired and want to lie down for a while.',fields:{energy:'low',wants_rest:'yes',wants_company:'unknown'},scene:{pose:'lying',light:'off',theme:'apricot',decorations:['tree','blanket']}},
  {id:'company',label:'Company',text:'I’d love some company over a bowl of noodles.',fields:{wants_food:'yes',wants_company:'yes',wants_reading:'unknown'},scene:{pose:'standing',light:'warm',theme:'apricot',decorations:['tree','lamp','noodles']}},
];
export const initialScene:Scene={pose:'sitting',light:'warm',theme:'apricot',decorations:['tree','lamp','book','chair']};
export const friendScene:Scene={pose:'standing',light:'warm',theme:'lavender',decorations:['tree','lamp','noodles']};
