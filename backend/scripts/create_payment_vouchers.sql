-- Create payment_vouchers table
-- Run this in psql or pgAdmin: psql -U postgres -d royal_builder -f scripts/create_payment_vouchers.sql

CREATE TABLE IF NOT EXISTS payment_vouchers (
    id SERIAL PRIMARY KEY,
    voucher_no VARCHAR UNIQUE NOT NULL,
    date DATE NOT NULL,
    amount_dhs INTEGER DEFAULT 0,
    amount_fils INTEGER DEFAULT 0,
    paid_to VARCHAR NOT NULL,
    amount_in_words TEXT,
    cash_or_cheque_no VARCHAR,
    bank_name VARCHAR,
    bank_date DATE,
    being TEXT,
    receiver_signature VARCHAR,
    accountant_signature VARCHAR,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS ix_payment_vouchers_id ON payment_vouchers (id);
CREATE INDEX IF NOT EXISTS ix_payment_vouchers_voucher_no ON payment_vouchers (voucher_no);
