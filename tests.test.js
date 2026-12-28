import test from 'node:test';import assert from 'node:assert/strict';import {canAccessSquad,allowedSquads} from './server/utils/http.js';
test('full access staff can access all squads',()=>assert.equal(canAccessSquad({fullAccess:true},'85'),true));
test('scoped staff cannot access another squad',()=>assert.equal(canAccessSquad({fullAccess:false,permittedSquads:['84']},'85'),false));
test('scoped staff can access assigned squad',()=>assert.equal(canAccessSquad({permittedSquads:['84']},'84'),true));
test('full access scope is unrestricted',()=>assert.equal(allowedSquads({fullAccess:true}),null));
test('empty scoped staff has no squads',()=>assert.deepEqual(allowedSquads({permittedSquads:[]}),[]));
