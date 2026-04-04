export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "project_manager" | "accountant";
  is_active: boolean;
}

export interface Project {
  id: number;
  name: string;
  location: string;
  start_date: string;
  end_date: string;
  budget: number;
  status: "active" | "completed" | "on_hold";
  manager_id: number;
  created_at: string;
}

export interface ProjectDetail {
  id: number;
  name: string;
  location?: string;
  client?: string;
  manager?: string;
  budget: number;
  start_date?: string;
  end_date?: string;
  status: "active" | "completed" | "on_hold";
  worker_ids?: number[];
  created_at: string;
}

export interface Worker {
  id: number;
  name: string;
  trade: string;
  phone: string;
  nationality: string;
  daily_wage: number;
  is_active: boolean;
}

export interface Attendance {
  id: number;
  worker_id: number;
  date: string;
  present: boolean;
}

export interface Expense {
  id: number;
  project_id: number;
  description: string;
  amount: number;
  date: string;
  category: "material" | "labour" | "equipment" | "other";
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company_name?: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface ProjectState {
  projects: Project[];
  current: ProjectDetail | null;
  loading: boolean;
  error: string | null;
}

export interface WorkerState {
  workers: Worker[];
  loading: boolean;
  error: string | null;
}

export interface InvoiceItemType {
  id?: number;
  invoice_id?: number;
  s_no: number;
  description: string;
  quantity: number;
  rate: number;
  per: string;
  vat_percent: number;
  amount: number;
  vat_amount: number;
  total: number;
}

export interface InvoiceType {
  id: number;
  invoice_no: string;
  trn_no?: string;
  customer_name: string;
  customer_trn_no?: string;
  bill_to_address?: string;
  phone?: string;
  fax?: string;
  contact_person?: string;
  project_number?: string;
  invoice_date: string;
  currency: string;
  subtotal: number;
  vat_total: number;
  total_incl_vat: number;
  amount_in_words?: string;
  payment_terms?: string;
  remarks?: string;
  prepared_by?: string;
  receivers_name?: string;
  receivers_sign_date?: string;
  authorized_by?: string;
  created_at: string;
  updated_at?: string;
  items: InvoiceItemType[];
}

export interface InvoiceCreatePayload {
  customer_name: string;
  customer_trn_no?: string;
  bill_to_address?: string;
  phone?: string;
  fax?: string;
  contact_person?: string;
  project_number?: string;
  invoice_date: string;
  currency: string;
  items: { description: string; quantity: number; rate: number; per?: string; vat_percent: number }[];
  amount_in_words?: string;
  payment_terms?: string;
  remarks?: string;
  prepared_by?: string;
  receivers_name?: string;
  receivers_sign_date?: string;
  authorized_by?: string;
}

export interface InvoiceState {
  invoices: InvoiceType[];
  current: InvoiceType | null;
  loading: boolean;
  error: string | null;
}

export interface QuotationItemType {
  id?: number;
  quotation_id?: number;
  s_no: number;
  description: string;
  amount: number;
}

export interface QuotationType {
  id: number;
  quotation_no: string;
  date: string;
  bill_to?: string;
  to_person?: string;
  invoice_reference_no?: string;
  currency: string;
  subtotal: number;
  amount_in_words?: string;
  prepared_by?: string;
  receiver_sign?: string;
  company_sign?: string;
  created_at: string;
  updated_at?: string;
  items: QuotationItemType[];
}

export interface QuotationCreatePayload {
  date: string;
  bill_to?: string;
  to_person?: string;
  invoice_reference_no?: string;
  currency: string;
  items: { description: string; amount: number }[];
  amount_in_words?: string;
  prepared_by?: string;
  receiver_sign?: string;
  company_sign?: string;
}

export interface QuotationState {
  quotations: QuotationType[];
  current: QuotationType | null;
  loading: boolean;
  error: string | null;
}

export interface PaymentVoucherType {
  id: number;
  voucher_no: string;
  date: string;
  amount_dhs: number;
  amount_fils: number;
  paid_to: string;
  amount_in_words?: string;
  cash_or_cheque_no?: string;
  bank_name?: string;
  bank_date?: string;
  being?: string;
  receiver_signature?: string;
  accountant_signature?: string;
  created_at: string;
  updated_at?: string;
}

export interface PaymentVoucherCreatePayload {
  date: string;
  amount_dhs: number;
  amount_fils: number;
  paid_to: string;
  amount_in_words?: string;
  cash_or_cheque_no?: string;
  bank_name?: string;
  bank_date?: string;
  being?: string;
  receiver_signature?: string;
  accountant_signature?: string;
}

export interface PaymentVoucherState {
  paymentVouchers: PaymentVoucherType[];
  current: PaymentVoucherType | null;
  loading: boolean;
  error: string | null;
}
