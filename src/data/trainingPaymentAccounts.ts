/**
 * Zakeem Solutions — Authoritative IT Training Payment Accounts & Receipt Instructions
 *
 * Shared across:
 * - Public IT Training Application Form (web view + copy buttons)
 * - Printable / Downloadable Hardcopy Application Form
 * - Admin Training Invoice & Payment Receipt Generator Modal
 */

export interface TrainingPaymentAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export const TRAINING_PAYMENT_ACCOUNTS: readonly TrainingPaymentAccount[] = [
  {
    id: "access-bank",
    bankName: "Access Bank",
    accountName: "Zakeem Solutions Limited",
    accountNumber: "1992472996",
  },
  {
    id: "gtbank",
    bankName: "GTBank",
    accountName: "Aminu Shaibu",
    accountNumber: "0021621685",
  },
  {
    id: "opay",
    bankName: "OPay",
    accountName: "Aminu Shaibu",
    accountNumber: "8063291667",
  },
] as const;

export const TRAINING_PAYMENT_INSTRUCTIONS = {
  receiptNote:
    "Kindly send payment receipt via WhatsApp or email after completing your transfer.",
  whatsappDisplay: "+234 806 3291 667",
  whatsappHref: "https://wa.me/2348063291667",
  emails: ["admissions@zakeemsolutions.com", "zakeemsolutions@gmail.com"] as const,
};
