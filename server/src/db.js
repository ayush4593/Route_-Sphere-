import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
dotenv.config();
const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.env.DATABASE_FILE || './data/routesphere.sqlite';
const dbPath = path.resolve(here, '..', file);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'dispatcher', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS shipments (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, tracking_code TEXT NOT NULL, customer TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Pending', priority TEXT NOT NULL DEFAULT 'Normal', eta TEXT, driver_id INTEGER, vehicle_id INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(user_id, tracking_code));
CREATE TABLE IF NOT EXISTS drivers (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, phone TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Available', rating REAL NOT NULL DEFAULT 4.8, deliveries INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS vehicles (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, plate TEXT NOT NULL, type TEXT NOT NULL, capacity TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Available', mileage INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS tracking_events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE, event_key TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL, note TEXT, occurred_at TEXT NOT NULL, UNIQUE(user_id,event_key));
CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, message TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'info', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
`);
export function seedUser(userId) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM shipments WHERE user_id=?').get(userId).n;
  if (count) return;
  const addDriver = db.prepare('INSERT INTO drivers(user_id,name,phone,status,rating,deliveries) VALUES(?,?,?,?,?,?)');
  const driverIds = [['Aarav Mehta','+91 98765 43210','On Route',4.9,128],['Isha Kapoor','+91 98765 12340','Available',4.8,96],['Kabir Singh','+91 98765 67890','Available',4.7,84],['Diya Sharma','+91 98765 09876','Off Duty',4.9,142]].map(x=>Number(addDriver.run(userId,...x).lastInsertRowid));
  const addVehicle = db.prepare('INSERT INTO vehicles(user_id,plate,type,capacity,status,mileage) VALUES(?,?,?,?,?,?)');
  const vehicleIds = [['DL 01 AB 4821','Heavy Truck','12 Tons','On Route',48200],['HR 55 C 1024','Delivery Van','2 Tons','Available',21800],['UP 16 GT 7788','Mini Truck','5 Tons','Available',36700],['DL 8C AA 9012','Refrigerated','4 Tons','Maintenance',55200]].map(x=>Number(addVehicle.run(userId,...x).lastInsertRowid));
  const addShipment = db.prepare('INSERT INTO shipments(user_id,tracking_code,customer,origin,destination,status,priority,eta,driver_id,vehicle_id) VALUES(?,?,?,?,?,?,?,?,?,?)');
  const now = new Date(); const iso = (h)=>new Date(now.getTime()+h*3600000).toISOString();
  [['RS-20481','Northstar Retail','New Delhi','Jaipur','In Transit','High',iso(5),driverIds[0],vehicleIds[0]],['RS-20482','Urban Living Co.','Gurugram','Chandigarh','Out for Delivery','Normal',iso(2),driverIds[1],vehicleIds[1]],['RS-20483','Apex Electronics','Noida','Lucknow','Pending','Normal',iso(18),null,null],['RS-20484','Green Basket','Faridabad','Agra','Delayed','Urgent',iso(-1),driverIds[2],vehicleIds[2]],['RS-20485','Nova Healthcare','Delhi','Dehradun','Delivered','Normal',iso(-4),driverIds[3],vehicleIds[1]],['RS-20486','Metro Supplies','Ghaziabad','Kanpur','In Transit','High',iso(8),driverIds[0],vehicleIds[2]]].forEach(x=>addShipment.run(userId,...x));
  const activity = db.prepare('INSERT INTO activity(user_id,message,kind) VALUES(?,?,?)');
  [['Your RouteSphere workspace is ready.','success'],['Shipment RS-20481 is on its way to Jaipur.','info'],['Vehicle DL 8C AA 9012 needs a maintenance check.','warning']].forEach(x=>activity.run(userId,...x));
}
