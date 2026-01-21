import "dotenv/config";
import express from "express"
import loginRoutes from "./login.js"
import FormRoutes from "./routers/formHandling.js"
import AdminRoutes from "./routers/Admin.js"
import cors from "cors"
import helmet from "helmet";
import compression from "compression";

const port = process.env.PORT || 3000;
const app = express();

app.use(helmet());
app.use(compression());
app.use(express.json());

// Seed initial admin - wait for DB to be ready first
import { db, dbReady } from "./db.js";
(async () => {
  try {
    // Wait for database tables to be created first
    await dbReady;

    const adminEmail = "ammanfawaz272@gmail.com";
    const [rows] = await db.query("SELECT 1 FROM admins WHERE EMAIL = ?", [adminEmail]);
    if (rows.length === 0) {
      await db.query("INSERT INTO admins (EMAIL) VALUES (?)", [adminEmail]);
      console.log(`✅ Seeded admin: ${adminEmail}`);
    } else {
      console.log(`✅ Admin exists: ${adminEmail}`);
    }
  } catch (e) {
    console.error("❌ Failed to seed admin:", e);
  }
})();

const isLocalOrigin = (origin) => {
  if (!origin) return true;
  // Match localhost, 127.0.0.1, or private network IP ranges
  return /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin);
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc)
    if (!origin) return callback(null, true);

    // Allow local network IPs
    if (isLocalOrigin(origin)) return callback(null, true);

    // Allow configured frontend URL (production)
    if (origin === process.env.FRONTEND_URL) return callback(null, true);

    // TODO DEPLOYMENT: Remove this before production! Security risk!
    // Allow ngrok URLs (for remote testing)
    if (origin.includes('.ngrok-free.dev') || origin.includes('.ngrok.io')) {
      return callback(null, true);
    }

    // Reject all others
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  optionsSuccessStatus: 200
}
app.use(cors(corsOptions));

app.use("/login", loginRoutes);
app.use("/form", FormRoutes);
app.use("/admin", AdminRoutes);
app.listen(port, '0.0.0.0', () => {
  console.log(`Running at 0.0.0.0:${port}`)
})