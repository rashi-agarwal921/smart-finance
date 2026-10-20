const express = require("express");

const {
  createTransaction,
  getTransactions,
  deleteTransaction,
  updateTransaction,
  bulkImportTransactions,
  getLegacyStatus,
  claimLegacyTransactions,
} = require("../controllers/transactionController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All transaction endpoints require verified authentication
router.use(protect);

router.get("/legacy-status", getLegacyStatus);
router.post("/claim-legacy", claimLegacyTransactions);
router.post("/bulk-import", bulkImportTransactions);

router.post("/", createTransaction);
router.get("/", getTransactions);
router.delete("/:id", deleteTransaction);
router.put("/:id", updateTransaction);

module.exports = router;

