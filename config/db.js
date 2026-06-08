import mysql from "mysql2";

// MySQL connection
const db = mysql.createConnection({
  host: "127.0.0.1",    // use IPv4 explicitly
  port: 3306,           // default XAMPP MySQL port
  user: "root",         // default XAMPP user
  password: "",         // default XAMPP password
  database: "award",    // your database name
});

// connect to MySQL
db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err);
  } else {
    console.log("✅ MySQL connected (award DB)");
  }
});

export default db;
