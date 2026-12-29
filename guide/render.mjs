/** Assemble the offline page for both the router and connector builds. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const template=readFileSync(new URL('./guide.template.html',import.meta.url),'utf8');

function cspHash(tag){
  const part=template.split('<'+tag+'>');
  assert.equal(part.length,2);
  const source=part[1].split('</'+tag+'>')[0].replace(/\r\n?/g,'\n');
  return createHash('sha256').update(source).digest('base64');
}

export function renderGuide({pages,files,digest},attachment){
  assert(attachment.trim(),'Missing standalone Vessel guidance');
  const json=JSON.stringify({pages,files,digest,attachment}).replaceAll('<','\\u003c');
  assert.equal(template.split('@VESSEL_DATA@').length,2);
  return template.replace('@CSS_SHA@',cspHash('style')).replace('@JS_SHA@',cspHash('script'))
    .replace('@VESSEL_DATA@',()=>json);
}
