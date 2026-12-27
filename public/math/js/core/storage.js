const NS='leomath.v1';
const k=key=>`${NS}:${key}`;
let available=true;
const memory=new Map();
export function storageAvailable(){try{localStorage.setItem(k('__t'),'1');localStorage.removeItem(k('__t'));return true;}catch{available=false;return false;}}
export function get(key,fallback=null){if(available){try{const raw=localStorage.getItem(k(key));if(raw!=null){memory.set(key,raw);return JSON.parse(raw);}return fallback;}catch{available=false;}}try{return memory.has(key)?JSON.parse(memory.get(key)):fallback;}catch{return fallback;}}
export function set(key,value){const raw=JSON.stringify(value);memory.set(key,raw);if(available)try{localStorage.setItem(k(key),raw);return true;}catch{available=false;}return false;}
export function del(key){memory.delete(key);try{localStorage.removeItem(k(key));}catch{}}
export function allKeys(){const out=new Set(memory.keys());try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(NS+':'))out.add(key.slice(NS.length+1));}}catch{}return [...out];}
export function wipe(){allKeys().forEach(del);}
