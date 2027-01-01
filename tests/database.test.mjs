// Runs the real schema in an in-process Postgres with a stand-in for Supabase's
// auth schema, then checks who can do what.
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const db = new PGlite()
await db.exec(`
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  create publication supabase_realtime;
`)
const schema = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8')
await db.exec(schema)
await db.exec(schema) // must be safe to re-run
let passed = 0
const ok = (name) => { passed++; console.log('  ✓', name) }

await db.exec(`insert into allowed_emails values (1,'a@x.com'),(2,'b@x.com')`)
const mk = async (e) => (await db.query(`insert into auth.users(email) values ($1) returning id`, [e])).rows[0].id
const a = await mk('a@x.com'), b = await mk('B@x.com')
await assert.rejects(mk('intruder@x.com'), /private/); ok('unlisted email cannot sign up')
await assert.rejects(db.exec(`insert into allowed_emails values (3,'c@x.com')`)); ok('no third slot')
assert.equal((await db.query('select * from profiles')).rows.length, 2); ok('two profiles created')

async function as(uid, sql, role = 'authenticated') {
  await db.exec(`select set_config('test.uid','${uid ?? ''}',false); set role ${role};`)
  try { return await db.query(sql) } finally { await db.exec('reset role') }
}

const post = (await as(a, `insert into posts(body) values ('hi') returning id`)).rows[0].id
assert.equal((await as(b, 'select * from posts')).rows.length, 1); ok('partner reads my update')
assert.equal((await as(b, `update posts set body='x' where id='${post}' returning id`)).rows.length, 0)
assert.equal((await as(b, `delete from posts where id='${post}' returning id`)).rows.length, 0); ok('partner cannot edit or delete my update')
await assert.rejects(as(b, `insert into posts(author_id, body) values ('${a}','fake')`)); ok('cannot post as the other person')
await as(b, `insert into post_reactions(post_id, emoji) values ('${post}','💚')`); ok('partner can react')
await as(a, `insert into logs(kind,name) values ('meal','Tapsilog')`)
assert.equal((await as(b, 'select * from logs')).rows.length, 1); ok('lifestyle logs are shared')

const exp = (await as(a, `insert into expenses(title,amount,category,paid_by) values ('Lunch',150,'Food','${a}') returning id`)).rows[0].id
assert.equal((await as(b, `update expenses set amount=160 where id='${exp}' returning id`)).rows.length, 1); ok('expenses are editable by both')
await assert.rejects(as(a, `insert into expenses(title,amount,category,paid_by) values ('x',-1,'Food','${a}')`)); ok('negative amount rejected')
await as(a, `insert into budgets(period,scope,amount) values ('daily','everyone',500)`)
await assert.rejects(as(b, `insert into budgets(period,scope,amount) values ('daily','everyone',600)`)); ok('one budget per period and scope')

const stranger = '00000000-0000-0000-0000-000000000009'
for (const t of ['posts','expenses','profiles','notes','tasks','events','logs'])
  assert.equal((await as(stranger, `select * from ${t}`)).rows.length, 0)
await assert.rejects(as(stranger, `insert into expenses(title,amount,category,paid_by) values ('x',1,'Food','${a}')`)); ok('a non-member account sees and writes nothing')
await assert.rejects(as(null, 'select * from expenses', 'anon')); ok('signed-out visitors are refused')
await assert.rejects(as(a, 'select * from allowed_emails')); ok('allow-list is not reachable from the app')
assert.equal((await as(a, `update profiles set display_name='zz' where id='${b}' returning id`)).rows.length, 0); ok('cannot rename the other profile')
console.log(`database: ${passed} checks passed`)
