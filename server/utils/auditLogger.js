const AuditLog = require("../models/AuditLog");

const logAudit = async ({ actor, action, entityType, entityId, details = {} }) => {
  try {
    await AuditLog.create({
      actor,
      action,
      entityType,
      entityId,
      details,
    });
  } catch (error) {
    console.error("AUDIT LOG ERROR:", error);
  }
};

module.exports = logAudit;