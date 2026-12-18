const Database=require('better-sqlite3');
const db=new Database(process.env.DB_PATH||'soulcash.db');
db.pragma('journal_mode = WAL');db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,first_name TEXT NOT NULL,last_name TEXT NOT NULL,
 email TEXT UNIQUE NOT NULL,phone TEXT UNIQUE NOT NULL,doc_number TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,
 email_verified INTEGER DEFAULT 0,phone_verified INTEGER DEFAULT 0,kyc_status TEXT DEFAULT 'none',
 locale TEXT,tag TEXT UNIQUE NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS email_codes(user_id INTEGER PRIMARY KEY,code_hash TEXT,expires_at INTEGER,attempts INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),
 amount INTEGER NOT NULL,kind TEXT NOT NULL,ref TEXT UNIQUE NOT NULL,counterparty_id INTEGER,note TEXT,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS ix_ledger_user ON ledger(user_id,id);
CREATE TABLE IF NOT EXISTS gift_cards(code TEXT PRIMARY KEY,amount INTEGER NOT NULL,redeemed_by INTEGER,redeemed_at TEXT);
`);
module.exports=db;
