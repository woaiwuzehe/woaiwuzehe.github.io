import {readFileSync} from 'node:fs';
export default async function(){
  const {base}=JSON.parse(readFileSync('dist/deploy-meta.json','utf8'));
  await fetch(`http://127.0.0.1:5176${base}__qa_shutdown`,{method:'POST'}).catch(()=>{});
}
