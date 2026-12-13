import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {categories} from '../src/data.mjs';
import {members,viewers} from '../server/seed.mjs';
import {rosterEmails} from '../server/roster-emails.mjs';
test('all award categories have unique valid WebP artwork and all seeded members have unique institutional emails',()=>{
  assert.equal(categories.length,17);
  assert.equal(new Set(categories.map(c=>c.art)).size,17);
  for(const c of categories){const bytes=readFileSync(new URL('../public'+c.art,import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');}
  assert.equal(members.length,55);assert.equal(viewers.length,5);
  const emails=members.map(name=>rosterEmails.get(name));
  assert.ok(emails.every(email=>email?.endsWith('@unsa.edu.pe')));assert.equal(new Set(emails).size,55);
});
