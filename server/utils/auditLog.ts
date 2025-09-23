import { db } from "../db";
import { auditLogs } from "../shared/schema";

interface AuditLogInput {
  action: string;
  performedBy: string;
  target?: string;
  details?: any;
}

export async function createAuditLog({ action, performedBy, target, details }: AuditLogInput) {
  await db.insert(auditLogs).values({
    action,
    performedBy,
    target,
    details: details ? (typeof details === 'object' ? JSON.stringify(details) : details) : null,
  });
}
