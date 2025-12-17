import { db, schema } from "../db";

interface CreateAuditLogParams {
  action: string;
  performedBy: string;
  target?: string;
  details?: any;
  userId?: string; 
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  performedBy: string;
  action: string;
  target?: string;
  details?: any;
  userId?: string; 
}

// ---------------------
// Create Audit Log
// ---------------------
export async function createAuditLog({
  action,
  performedBy,
  target,
  details,
  userId,
}: CreateAuditLogParams): Promise<void> {
  await db.insert(schema.auditLogs).values({
    action,
    performedBy,
    target,
    userId, 
    details: details ? JSON.stringify(details) : null,
    createdAt: new Date(),
  });
}

// ---------------------
// Get All Audit Logs
// ---------------------
export async function getAllAuditLogs(): Promise<AuditLog[]> {
  const logs = await db
    .select()
    .from(schema.auditLogs)
    .orderBy(schema.auditLogs.createdAt);

  return logs.map((log) => ({
    id: log.id,
    timestamp: log.createdAt || new Date(),
    performedBy: log.performedBy,
    action: log.action,
    target: log.target || undefined,
    userId: log.userId || undefined, 
    details: log.details ? JSON.parse(log.details) : undefined,
  }));
}
