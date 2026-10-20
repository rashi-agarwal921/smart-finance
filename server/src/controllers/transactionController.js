const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

// Helper to validate transaction payload
function validateTransactionData({ type, amount, category, description, date }) {
  const errors = [];

  if (!type || !["income", "expense"].includes(type)) {
    errors.push("Type must be either 'income' or 'expense'");
  }

  const numericAmount = Number(amount);
  if (amount === undefined || amount === null || isNaN(numericAmount) || numericAmount <= 0) {
    errors.push("Amount must be a positive number greater than 0");
  }

  if (!category || typeof category !== "string" || !category.trim()) {
    errors.push("Category is required");
  }

  if (!description || typeof description !== "string" || !description.trim()) {
    errors.push("Description is required");
  }

  if (date !== undefined && date !== null && date !== "") {
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      errors.push("Invalid date format");
    }
  }

  return errors;
}

async function createTransaction(req, res) {
  try {
    const { type, amount, category, description, date } = req.body;

    const validationErrors = validateTransactionData({
      type,
      amount,
      category,
      description,
      date,
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: validationErrors.join(". "),
        errors: validationErrors,
      });
    }

    const payload = {
      type,
      amount: Number(amount),
      category: category.trim(),
      description: description.trim(),
      date: date ? new Date(date) : new Date(),
      userId: req.user._id, // Enforce authenticated user ownership
    };

    const transaction = await Transaction.create(payload);
    res.status(201).json(transaction);
  } catch (error) {
    console.error("Create transaction error:", error.message);
    res.status(500).json({
      message: "Failed to create transaction",
      error: error.message,
    });
  }
}

async function getTransactions(req, res) {
  try {
    // Isolated strictly to the authenticated user
    const transactions = await Transaction.find({ userId: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });

    res.json(transactions);
  } catch (error) {
    console.error("Fetch transactions error:", error.message);
    res.status(500).json({
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
}

async function deleteTransaction(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID format",
      });
    }

    // Only allow deletion if the transaction belongs to the requesting user
    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found or not authorized to delete",
      });
    }

    res.json({
      message: "Transaction deleted successfully",
      id: transaction._id,
    });
  } catch (error) {
    console.error("Delete transaction error:", error.message);
    res.status(500).json({
      message: "Failed to delete transaction",
      error: error.message,
    });
  }
}

async function updateTransaction(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID format",
      });
    }

    const { type, amount, category, description, date } = req.body;

    const validationErrors = validateTransactionData({
      type,
      amount,
      category,
      description,
      date,
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: validationErrors.join(". "),
        errors: validationErrors,
      });
    }

    const updatePayload = {
      type,
      amount: Number(amount),
      category: category.trim(),
      description: description.trim(),
      date: date ? new Date(date) : new Date(),
    };

    // Only allow update if the transaction belongs to the requesting user
    const transaction = await Transaction.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      updatePayload,
      {
        new: true,
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found or not authorized to update",
      });
    }

    res.json(transaction);
  } catch (error) {
    console.error("Update transaction error:", error.message);
    res.status(500).json({
      message: "Failed to update transaction",
      error: error.message,
    });
  }
}

async function bulkImportTransactions(req, res) {
  try {
    const { transactions } = req.body;

    if (!Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({
        message: "Please provide an array of transactions to import",
      });
    }

    const validDocs = [];
    for (const t of transactions) {
      const errors = validateTransactionData(t);
      if (errors.length === 0) {
        validDocs.push({
          type: t.type,
          amount: Number(t.amount),
          category: String(t.category).trim(),
          description: String(t.description).trim(),
          date: t.date ? new Date(t.date) : new Date(),
          userId: req.user ? req.user._id : undefined,
        });
      }
    }

    if (validDocs.length === 0) {
      return res.status(400).json({
        message: "No valid transaction records found in the import payload",
      });
    }

    const inserted = await Transaction.insertMany(validDocs);

    res.status(201).json({
      message: `Successfully imported ${inserted.length} transaction(s) into your account`,
      count: inserted.length,
      transactions: inserted,
    });
  } catch (error) {
    console.error("Bulk import transactions error:", error.message);
    res.status(500).json({
      message: "Failed to import guest transactions",
      error: error.message,
    });
  }
}

// Check how many unassigned legacy records exist (userId is null or missing)
async function getLegacyStatus(req, res) {
  try {
    const count = await Transaction.countDocuments({
      $or: [{ userId: null }, { userId: { $exists: false } }],
    });
    res.json({ unassignedCount: count });
  } catch (error) {
    console.error("Get legacy status error:", error.message);
    res.status(500).json({ message: "Failed to check legacy status" });
  }
}

// Deliberately associate unassigned legacy records with the authenticated user
async function claimLegacyTransactions(req, res) {
  try {
    const result = await Transaction.updateMany(
      { $or: [{ userId: null }, { userId: { $exists: false } }] },
      { $set: { userId: req.user._id } }
    );

    res.json({
      message: `Successfully associated ${result.modifiedCount} legacy transaction(s) with your account`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Claim legacy transactions error:", error.message);
    res.status(500).json({ message: "Failed to claim legacy transactions" });
  }
}

module.exports = {
  createTransaction,
  getTransactions,
  deleteTransaction,
  updateTransaction,
  bulkImportTransactions,
  getLegacyStatus,
  claimLegacyTransactions,
};

