const apps=[];export const getApps=()=>apps;export function initializeApp(o,name){const a={name,options:o};apps.push(a);return a}export async function deleteApp(a){apps.splice(apps.indexOf(a),1)}
