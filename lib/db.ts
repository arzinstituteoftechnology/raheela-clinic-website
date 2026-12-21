import mysql from "mysql2/promise";
import { SEED_MEDICINES } from "./seed";

let pool: mysql.Pool | null = null;
export function isDbConfigured(): boolean {
  return Boolean(process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE);
}
export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      connectTimeout: 10000,
    });
  }
  return pool;
}

let tablesReady = false;
export async function ensureTables(): Promise<void> {
  if (tablesReady) return;
  const db = getPool();
  await db.query(`CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL, phone VARCHAR(40) NOT NULL,
    date DATE NOT NULL, slot VARCHAR(10) NOT NULL,
    symptoms TEXT NULL, status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_slot (date, slot), INDEX idx_appt_date (date)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS medicines (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL, category VARCHAR(80) NOT NULL DEFAULT '',
    price INT NOT NULL DEFAULT 0, stock INT NOT NULL DEFAULT 0,
    icon VARCHAR(16) NOT NULL DEFAULT '🌿', description VARCHAR(300) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS orders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL, phone VARCHAR(40) NOT NULL,
    address VARCHAR(400) NOT NULL DEFAULT '', method VARCHAR(20) NOT NULL DEFAULT 'cod',
    total INT NOT NULL DEFAULT 0, status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL, medicine_name VARCHAR(160) NOT NULL,
    price INT NOT NULL, qty INT NOT NULL,
    INDEX idx_items_order (order_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS site_settings (
    \`key\` VARCHAR(80) PRIMARY KEY,
    value MEDIUMTEXT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const [rows] = await db.query("SELECT COUNT(*) AS c FROM medicines");
  const count = (rows as { c: number }[])[0]?.c ?? 0;
  if (count === 0) {
    for (const m of SEED_MEDICINES) {
      await db.execute(
        "INSERT INTO medicines (name, category, price, stock, icon, description) VALUES (?,?,?,?,?,?)",
        [m.name, m.category, m.price, m.stock, m.icon, m.desc],
      );
    }
  }

  // Business model: fee/token/queue/file columns + patient accounts + courses
  const cols: [string,string][] = [
    ["fee","INT NOT NULL DEFAULT 1500"],["payment_method","VARCHAR(30) NOT NULL DEFAULT 'counter'"],
    ["payment_screenshot","MEDIUMTEXT NULL"],["payment_status","VARCHAR(30) NOT NULL DEFAULT 'unpaid'"],
    ["token","VARCHAR(20) NULL"],["queue_status","VARCHAR(20) NOT NULL DEFAULT 'waiting'"],
    ["age","VARCHAR(20) NULL"],["disease","VARCHAR(200) NULL"],["history","TEXT NULL"],["old_medicine","TEXT NULL"],
  ];
  for (const [c,def] of cols) {
    const [r] = await db.query("SHOW COLUMNS FROM appointments LIKE ?",[c]);
    if ((r as unknown[]).length===0) await db.query(`ALTER TABLE appointments ADD COLUMN ${c} ${def}`);
  }
  try { await db.query("ALTER TABLE appointments DROP INDEX uniq_slot"); } catch {}
  await db.query(`CREATE TABLE IF NOT EXISTS patient_accounts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL UNIQUE, pin_hash VARCHAR(128) NOT NULL, salt VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS courses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(160) NOT NULL,
    duration_days INT NOT NULL DEFAULT 30, price INT NOT NULL DEFAULT 0,
    description TEXT NULL, active TINYINT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS enrollments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, patient_id BIGINT UNSIGNED NOT NULL,
    course_id BIGINT UNSIGNED NOT NULL, start_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending', payment_method VARCHAR(30) NOT NULL DEFAULT 'counter',
    payment_screenshot MEDIUMTEXT NULL, payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_enr_patient (patient_id), INDEX idx_enr_course (course_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS course_days (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, enrollment_id BIGINT UNSIGNED NOT NULL,
    day_date DATE NOT NULL, taken TINYINT NOT NULL DEFAULT 1, marked_by VARCHAR(20) NOT NULL DEFAULT 'patient',
    UNIQUE KEY uniq_day (enrollment_id, day_date)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS patient_records (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(40) NOT NULL,
    title VARCHAR(200) NOT NULL, detail TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_rec_phone (phone)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const [cr] = await db.query("SELECT COUNT(*) AS c FROM courses");
  if (((cr as {c:number}[])[0]?.c ?? 0) === 0) {
    await db.query(`INSERT INTO courses (name,duration_days,price,description) VALUES
      ('Allergy Course',90,0,'Allergy ke liye mukammal course — price clinic se confirm karein'),
      ('Man Power Course',90,0,'Man power / kamzori ke liye course — price clinic se confirm karein')`);
  }
  tablesReady = true;
}

let settingsReady = false;
export async function ensureSettingsTable(): Promise<void> {
  if (settingsReady) return;
  await ensureTables();
  settingsReady = true;
}
