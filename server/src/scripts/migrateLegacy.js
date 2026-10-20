/**
 * Smart Finance — Administrative Legacy Data Migration CLI
 *
 * Safely inspects and associates unassigned legacy transactions (records without userId)
 * to a specified registered user account.
 *
 * Usage:
 *   node src/scripts/migrateLegacy.js --email user@example.com
 *   node src/scripts/migrateLegacy.js --status
 */

require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const User = require("../models/User");

async function run() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart-finance";
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB:", mongoUri);

  const args = process.argv.slice(2);
  const isStatusOnly = args.includes("--status");
  const emailIndex = args.indexOf("--email");
  const targetEmail = emailIndex !== -1 ? args[emailIndex + 1] : null;

  const unassignedDocs = await Transaction.find({
    $or: [{ userId: null }, { userId: { $exists: false } }],
  });

  console.log(`\nFound ${unassignedDocs.length} unassigned legacy transaction(s) in database.\n`);

  if (unassignedDocs.length === 0) {
    console.log("No legacy transactions require migration.");
    process.exit(0);
  }

  // Display records
  unassignedDocs.forEach((doc, idx) => {
    console.log(
      `  [${idx + 1}] ID: ${doc._id} | Type: ${doc.type.toUpperCase().padEnd(7)} | Amount: ₹${doc.amount.toString().padEnd(6)} | Category: ${doc.category.padEnd(14)} | Desc: "${doc.description}"`
    );
  });

  if (isStatusOnly || !targetEmail) {
    console.log("\nTo assign these records to an account, re-run with:");
    console.log("  node src/scripts/migrateLegacy.js --email <registered_email>\n");
    process.exit(0);
  }

  const user = await User.findOne({ email: targetEmail.trim().toLowerCase() });
  if (!user) {
    console.error(`\nError: User with email "${targetEmail}" was not found in the database.`);
    console.error("Please create an account first or provide a valid registered email.");
    process.exit(1);
  }

  console.log(`\nTarget user found: "${user.name}" (${user.email}, ID: ${user._id})`);
  console.log(`Migrating ${unassignedDocs.length} transactions to user ${user.email}...`);

  const result = await Transaction.updateMany(
    { $or: [{ userId: null }, { userId: { $exists: false } }] },
    { $set: { userId: user._id } }
  );

  console.log(`\nSuccessfully migrated ${result.modifiedCount} transaction(s)!`);
  console.log("All legacy records are now safely associated with the authenticated account.\n");
  process.exit(0);
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
