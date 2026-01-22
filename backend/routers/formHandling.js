import { Router } from "express";
import { verifyToken } from "../middleware/verifyToken.js";
import { db } from "../db.js";
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isAdmin = async (email) => {
  try {
    const [rows] = await db.query("select 1 from admins WHERE EMAIL = ?", [email]);
    return rows.length > 0;
  } catch (err) {
    console.error("isAdmin check failed:", err);
    return false;
  }
};

// Helper function to format date for MySQL
const formatDateForMySQL = (dateString) => {
  if (!dateString) return null;

  try {
    // Handle different date formats
    let date;

    // Check if it's a number (Excel serial date)
    if (typeof dateString === 'number') {
      // Excel serial date (days since 1899-12-30)
      date = new Date((dateString - 25569) * 86400 * 1000);
    }
    // Check for DD.MM.YYYY format (European)
    else if (typeof dateString === 'string' && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateString.trim())) {
      const [day, month, year] = dateString.trim().split('.');
      date = new Date(year, month - 1, day);
    }
    // Check for DD/MM/YYYY format
    else if (typeof dateString === 'string' && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString.trim())) {
      const [day, month, year] = dateString.trim().split('/');
      date = new Date(year, month - 1, day);
    }
    // Check for YYYY-MM-DD format (ISO)
    else if (typeof dateString === 'string' && /^\d{4}-\d{1,2}-\d{1,2}/.test(dateString.trim())) {
      date = new Date(dateString.trim());
    }
    // Default: try parsing as-is
    else {
      date = new Date(dateString);
    }

    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return null;
    }

    // Convert to YYYY-MM-DD format
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (err) {
    console.error("Date formatting error:", err, "Input:", dateString);
    return null;
  }
};

router.post("/isAdmin", verifyToken, async (req, res) => {
  try {
    const email = req.user.userEmail;
    // TODO DEPLOYMENT: Remove debug logs before production
    console.log(`[DEBUG] /isAdmin check for: '${email}'`);
    const isUserAdmin = await isAdmin(email);
    console.log(`[DEBUG] /isAdmin DB result:`, isUserAdmin);
    return res.status(200).json({ isAdmin: isUserAdmin });
  } catch (err) {
    console.error("/isAdmin route failed:", err);
    return res.status(500).json({ message: "Internal server error", error: err.message, stack: err.stack });
  }
});

const logAction = async (userEmail, action, details) => {
  try {
    await db.query("INSERT INTO audit_logs (user_email, action, details) VALUES (?, ?, ?)", [userEmail, action, details]);
  } catch (err) {
    console.error("Failed to log action:", err);
  }
};



router.post("/formEntry", verifyToken, async (req, res) => {
  const {
    email,
    facultyName,
    designation,
    department,
    coApplicants,
    patentId,
    patentTitle,
    approvalType,
    dateOfApproval,
    documentLink,
    authors,
  } = req.body;


  try {
    // Check for duplicate combination of patentId + email (same person, same patent)
    const [existingRows] = await db.query(
      "SELECT 1 FROM patents WHERE patentId = ? AND email = ?",
      [patentId, email]
    );
    if (existingRows.length > 0) {
      return res.status(409).json({ message: "Duplicate entry: You have already submitted this patent." });
    }

    // Check for exact duplicate (all fields match for same user)
    const [exactDuplicate] = await db.query(
      `SELECT 1 FROM patents WHERE 
        email = ? AND 
        facultyName = ? AND 
        designation = ? AND 
        department = ? AND 
        COALESCE(coApplicants, '') = ? AND 
        patentId = ? AND 
        patentTitle = ? AND 
        approvalType = ? AND 
        dateOfApproval = ? AND 
        COALESCE(documentLink, '') = ? AND
        COALESCE(authors, '') = ?`,
      [
        email,
        facultyName,
        designation,
        department,
        coApplicants || '',
        patentId,
        patentTitle,
        approvalType,
        formatDateForMySQL(dateOfApproval),
        documentLink || '',
        authors || ''
      ]
    );
    if (exactDuplicate.length > 0) {
      return res.status(409).json({ message: "Exact duplicate entry detected. An identical entry with all the same information already exists." });
    }

    await db.query(
      `INSERT INTO patents 
  (email, facultyName, designation, department, coApplicants, patentId, patentTitle, approvalType, dateOfApproval, documentLink, authors)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        facultyName,
        designation,
        department,
        coApplicants,
        patentId,
        patentTitle,
        approvalType,
        formatDateForMySQL(dateOfApproval),
        documentLink,
        authors
      ]
    );

    await logAction(req.user.userEmail, "CREATE", `Created patent: ${patentTitle}`);
    return res.status(200).json({ message: "Patent submitted successfully" });
  } catch (e) {
    console.error('❌ Error in /formEntry:');
    console.error('Error message:', e.message);
    console.error('Error code:', e.code);
    console.error('SQL State:', e.sqlState);
    console.error('SQL Message:', e.sqlMessage);
    console.error('Request body:', req.body);
    console.error('Stack:', e.stack);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/formEntryBatchUpdate", verifyToken, async (req, res) => {
  // Batch update usually for admin or massive changes, strictly restrict or keep as is?
  // User didn't specify batch update rules, but implied admin access allows editing ANY entry.
  // For now I will assume this is an admin-only or specific feature.
  // As per instructions "users can edit only their entry", batch update makes it hard to enforce "only their entry" unless we check every single one.
  // I will leave it but add admin check if feasible, or just leave as is if it's used for bulk import corrections.
  // Actually, let's restrict to Admin for safety if this is "Bulk Import" related fix.
  // But wait, user said "add a admin acesss acount whihc allows any entry to be deleted and eddited".

  const isUserAdmin = await isAdmin(req.user.userEmail);
  if (!isUserAdmin) {
    return res
      .status(403)
      .json({ message: "Only admins can perform batch updates." });
  }

  const updates = req.body; // expecting array of updates

  if (!Array.isArray(updates)) {
    return res.status(400).json({ message: "Array expected" });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const query = `
      UPDATE patents
      SET 
        email = COALESCE(?, email),
        facultyName = COALESCE(?, facultyName),
        designation = COALESCE(?, designation),
        department = COALESCE(?, department),
        coApplicants = COALESCE(?, coApplicants),
        patentId = COALESCE(?, patentId),
        patentTitle = COALESCE(?, patentTitle),
        approvalType = COALESCE(?, approvalType),
        dateOfApproval = COALESCE(?, dateOfApproval),
        documentLink = COALESCE(?, documentLink),
        authors = COALESCE(?, authors)
      WHERE id = ?
    `;

    for (const row of updates) {
      await connection.query(query, [
        row.email ?? null,
        row.facultyName ?? null,
        row.designation ?? null,
        row.department ?? null,
        row.coApplicants ?? null,
        row.patentId ?? null,
        row.patentTitle ?? null,
        row.approvalType ?? null,
        formatDateForMySQL(row.dateOfApproval ?? null),
        row.documentLink ?? null,
        row.authors ?? null,
        row.id
      ]);
    }

    await connection.commit();
    await logAction(req.user.userEmail, "BATCH_UPDATE", `Batch updated ${updates.length} patents`);

    return res
      .status(200)
      .json({ message: "Batch update successful", count: updates.length });
  } catch (err) {
    await connection.rollback();
    console.error("Batch update error:", err);
    return res.status(500).json({ message: "Batch update failed" });
  } finally {
    connection.release();
  }
});

router.put("/formEntryUpdate", verifyToken, async (req, res) => {
  const {
    id,
    email,
    facultyName,
    designation,
    department,
    coApplicants,
    patentId,
    patentTitle,
    approvalType,
    dateOfApproval,
    documentLink,
    authors,
  } = req.body;

  const userEmail = req.user.userEmail;

  try {
    // Check ownership or admin
    const [rows] = await db.query("SELECT email FROM patents WHERE id = ?", [id]);
    const entry = rows[0];

    if (!entry) {
      return res.status(404).json({ message: "Patent not found" });
    }

    const isUserAdmin = await isAdmin(userEmail);
    if (entry.email !== userEmail && !isUserAdmin) {
      return res
        .status(403)
        .json({ message: "You are not authorized to edit this patent" });
    }

    await db.query(
      `UPDATE patents 
      SET email = ?, facultyName = ?, designation = ?, department = ?, coApplicants = ?, patentId = ?, patentTitle = ?, approvalType = ?, dateOfApproval = ?, documentLink = ?, authors = ?
      WHERE id = ?`,
      [
        email,
        facultyName,
        designation,
        department,
        coApplicants,
        patentId,
        patentTitle,
        approvalType,
        formatDateForMySQL(dateOfApproval),
        documentLink,
        authors,
        id
      ]
    );

    await logAction(userEmail, "UPDATE", `Updated patent ID: ${id} - ${patentTitle}`);
    return res.status(200).json({ message: "Patent updated successfully" });
  } catch (e) {
    console.error("Update error:", e);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/deleteEntry/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const userEmail = req.user.userEmail;
  try {
    // 1. Check ownership
    const [rows] = await db.query("SELECT email FROM patents WHERE id = ?", [id]);
    const entry = rows[0];

    if (!entry) {
      return res.status(404).json({ message: "Patent not found" });
    }

    const isUserAdmin = await isAdmin(userEmail);
    if (entry.email !== userEmail && !isUserAdmin) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this patent" });
    }

    // 2. Delete
    await db.query("DELETE FROM patents WHERE id = ?", [id]);

    await logAction(userEmail, "DELETE", `Deleted patent ID: ${id}`);

    return res
      .status(200)
      .json({ message: "Patent deleted successfully" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/formGet", async (req, res) => {
  try {
    // Pagination parameters (optional - backwards compatible)
    const pageParam = req.query.page;
    const limitParam = req.query.limit;
    const search = req.query.search || '';

    const page = pageParam ? parseInt(pageParam, 10) : null;
    const limit = limitParam ? parseInt(limitParam, 10) : null;

    console.log('📊 /formGet called with params:', {
      raw: { page: pageParam, limit: limitParam },
      parsed: { page, limit },
      hasValidParams: Boolean(page && limit && !isNaN(page) && !isNaN(limit))
    });

    // If pagination parameters provided, use paginated query
    if (page && limit && !isNaN(page) && !isNaN(limit) && page > 0 && limit > 0) {
      console.log('✅ Using pagination with page:', page, 'limit:', limit);
      const offset = (page - 1) * limit;

      // Build search condition
      let searchCondition = '';
      let searchParams = [];

      if (search) {
        searchCondition = `WHERE 
          facultyName LIKE ? OR 
          email LIKE ? OR 
          department LIKE ? OR 
          patentTitle LIKE ? OR 
          patentId LIKE ?`;
        const searchTerm = `%${search}%`;
        searchParams = [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm];
      }

      // Get total count
      const [countResult] = await db.query(
        `SELECT COUNT(*) as total FROM patents ${searchCondition}`,
        searchParams
      );
      const total = countResult[0].total;

      // Get paginated data
      const [rows] = await db.query(
        `SELECT * FROM patents ${searchCondition} ORDER BY id DESC LIMIT ? OFFSET ?`,
        [...searchParams, limit, offset]
      );

      console.log(`✅ Returning ${rows.length} records out of ${total} total`);

      return res.json({
        data: rows,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      });
    } else {
      console.log('⚠️ No pagination params, returning all records');
      // Backwards compatible: return all data if no pagination params
      const [rows] = await db.query("SELECT * FROM patents ORDER BY id DESC");
      console.log(`⚠️ Returning all ${rows.length} records`);
      return res.json(rows);
    }
  } catch (e) {
    console.error("Error in /formGet:", e);
    return res.status(500).json({ message: "error reading database", error: e.message });
  }
});

router.get("/downloadExcel", async (req, res) => {
  try {
    // Fetch all rows
    const [rows] = await db.query("SELECT * FROM patents");

    // Create workbook + sheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Patents");

    // 1. Add Title Row
    worksheet.mergeCells("A1:L1");
    const titleRow = worksheet.getRow(1);
    titleRow.getCell(1).value = "FACULTY PATENTS";
    titleRow.getCell(1).font = {
      name: "Arial",
      family: 4,
      size: 16,
      bold: true,
    };
    titleRow.getCell(1).alignment = { vertical: "middle", horizontal: "center" };
    titleRow.height = 30;

    // 2. Define Headers & Widths manually
    const columns = [
      { header: "ID", key: "id", width: 10 },
      { header: "Email", key: "email", width: 30 },
      { header: "Faculty Name", key: "facultyName", width: 25 },
      { header: "Designation", key: "designation", width: 25 },
      { header: "Department", key: "department", width: 20 },
      { header: "Co-Applicants", key: "coApplicants", width: 30 },
      { header: "Patent ID", key: "patentId", width: 20 },
      { header: "Patent Title", key: "patentTitle", width: 40 },
      { header: "Approval Type", key: "approvalType", width: 20 },
      { header: "Date of Approval", key: "dateOfApproval", width: 20 },
      { header: "Document Link", key: "documentLink", width: 40 },
      { header: "Authors", key: "authors", width: 25 },
    ];

    // Set widths
    columns.forEach((col, index) => {
      worksheet.getColumn(index + 1).width = col.width;
    });

    // Add Header Row at Row 2
    const headerRow = worksheet.addRow(columns.map((c) => c.header));

    // Style Header Row
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; // White text
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF4CAF50" }, // Green background
      };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    });
    headerRow.height = 25; // Header height

    // 3. Add Data Rows
    rows.forEach((row) => {
      const rowData = columns.map((col) => row[col.key]);
      const newRow = worksheet.addRow(rowData);

      // Style Data Cells: Alignment and Wrap Text for readability
      newRow.eachCell({ includeEmpty: true }, (cell) => {
        cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });



    // Response headers for browser download
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=patents.xlsx"
    );

    // Write workbook to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("Excel generation error:", err);
    res.status(500).json({ message: "Failed to generate Excel file" });
  }
});

router.get("/downloadTemplate", async (req, res) => {
  try {
    // Generate a new workbook for the template
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Patents");

    // 1. Add Title Row
    worksheet.mergeCells("A1:L1");
    const titleRow = worksheet.getRow(1);
    titleRow.getCell(1).value = "FACULTY PATENTS";
    titleRow.getCell(1).font = {
      name: "Arial",
      family: 4,
      size: 16,
      bold: true,
    };
    titleRow.getCell(1).alignment = { vertical: "middle", horizontal: "center" };
    titleRow.height = 30;

    // 2. Define Headers & Widths manually with helpful hints
    const columns = [
      { header: "ID (Auto-generated, leave empty)", width: 10 },
      { header: "Email (faculty@domain.com)", width: 35 },
      { header: "Faculty Name (Dr. John Doe)", width: 30 },
      { header: "Designation (Professor/Associate Professor/etc)", width: 40 },
      { header: "Department (CSE/ECE/EEE/MECH/CIVIL/IT/AIML/CSD/CSM/FED/MBA)", width: 60 },
      { header: "Co-Applicants (Name1, Name2, Name3)", width: 35 },
      { header: "Authors (1st Author/2nd Author/3rd Author/4th Author/5th Author/Others)", width: 60 },
      { header: "Patent ID (US1234567)", width: 25 },
      { header: "Patent Title", width: 45 },
      { header: "Approval Type (Granted or Published)", width: 35 },
      { header: "Date of Approval (YYYY-MM-DD or DD/MM/YYYY)", width: 40 },
      { header: "Document Link (https://...)", width: 45 },
    ];

    // Set widths
    columns.forEach((col, index) => {
      worksheet.getColumn(index + 1).width = col.width;
    });

    // Add Header Row at Row 2
    const headerRow = worksheet.addRow(columns.map((c) => c.header));

    // Style Header Row
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; // White text
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF4CAF50" }, // Green background
      };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    });
    headerRow.height = 25; // Header height

    // Response headers for browser download
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=patents_template.xlsx"
    );

    // Write workbook to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (e) {
    console.error("Template download error:", e);
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

export default router;
