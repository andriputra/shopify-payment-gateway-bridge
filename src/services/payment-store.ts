import fs from "fs";
import path from "path";
import { PaymentRecord, PaymentRecordStatus } from "../types";

const DATA_FILE = path.join(process.cwd(), "data", "payments.json");

export class PaymentStore {
  private ensureFile() {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]", "utf-8");
    }
  }

  private readAll(): PaymentRecord[] {
    this.ensureFile();
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8")) as PaymentRecord[];
  }

  private writeAll(records: PaymentRecord[]) {
    this.ensureFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), "utf-8");
  }

  save(record: PaymentRecord) {
    const records = this.readAll();
    records.push(record);
    this.writeAll(records);
  }

  findByExternalId(externalId: string): PaymentRecord | undefined {
    return this.readAll().find((record) => record.externalId === externalId);
  }

  updateStatus(externalId: string, status: PaymentRecordStatus) {
    const records = this.readAll();
    const next = records.map((record) =>
      record.externalId === externalId
        ? {
            ...record,
            status,
            updatedAt: new Date().toISOString()
          }
        : record
    );
    this.writeAll(next);
  }
}
