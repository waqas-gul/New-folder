import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import {
  fetchPaymentVouchers,
  fetchPaymentVoucherById,
  createPaymentVoucher,
  clearCurrent,
} from "../store/slices/paymentVoucherSlice";
import Header from "../components/shared/Header";
import { Plus, Eye, Download, ArrowLeft, Copy } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";
import type { PaymentVoucherCreatePayload, PaymentVoucherType } from "../types";

/** Parse amount string (e.g. "1234.50") into dhs and fils */
function parseAmount(val: string): { dhs: number; fils: number } {
  const n = parseFloat(String(val).replace(/[^0-9.]/g, "")) || 0;
  const dhs = Math.floor(n);
  const fils = Math.round((n - dhs) * 100) % 100;
  return { dhs, fils };
}

const PaymentVouchers: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { paymentVouchers, current, loading, error } = useAppSelector((s) => s.paymentVoucher);
  const [mode, setMode] = useState<"list" | "create" | "view">("list");
  const [viewingId, setViewingId] = useState<number | null>(() => {
    if (!id || id === "new") return null;
    const n = parseInt(id, 10);
    return isNaN(n) ? null : n;
  });

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paid_to, setPaid_to] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [cash_or_cheque_no, setCash_or_cheque_no] = useState("");
  const [bank_name, setBank_name] = useState("");
  const [bank_date, setBank_date] = useState("");
  const [being, setBeing] = useState("");

  const { dhs, fils } = useMemo(() => parseAmount(amountStr), [amountStr]);

  useEffect(() => {
    dispatch(fetchPaymentVouchers());
  }, [dispatch]);

  useEffect(() => {
    if (id === "new") {
      setMode("create");
      setViewingId(null);
    } else if (id) {
      const numId = parseInt(id, 10);
      if (!isNaN(numId)) {
        setMode("view");
        setViewingId(numId);
      }
    } else {
      setMode("list");
      setViewingId(null);
    }
  }, [id]);

  useEffect(() => {
    if (mode === "view" && viewingId) {
      dispatch(fetchPaymentVoucherById(viewingId));
    }
    if (mode === "list") {
      dispatch(clearCurrent());
    }
  }, [mode, viewingId, dispatch]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paid_to.trim()) {
      toast.error("Paid To is required");
      return;
    }
    const payload: PaymentVoucherCreatePayload = {
      date,
      amount_dhs: dhs,
      amount_fils: fils,
      paid_to: paid_to.trim(),
      cash_or_cheque_no: cash_or_cheque_no.trim() || undefined,
      bank_name: bank_name.trim() || undefined,
      bank_date: bank_date.trim() || undefined,
      being: being.trim() || undefined,
    };
    try {
      const result = await dispatch(createPaymentVoucher(payload)).unwrap();
      toast.success("Payment voucher created");
      navigate(`/payment-vouchers/${result.id}`);
    } catch (err: any) {
      toast.error(err || "Failed");
    }
  };

  const handleView = (voucherId: number) => {
    navigate(`/payment-vouchers/${voucherId}`);
  };

  const handleDownload = async (pv: PaymentVoucherType) => {
    try {
      const res = await api.get(`/payment-vouchers/${pv.id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${pv.voucher_no}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Download started");
    } catch (err: any) {
      let msg = "Download failed";
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const j = JSON.parse(text);
          msg = j.detail || msg;
        } catch {}
      } else if (err.response?.data?.detail) {
        msg = err.response.data.detail;
      }
      toast.error(msg);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/payment-vouchers/${current?.id ?? viewingId}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied");
  };

  const inputClass =
    "w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white text-sm focus:outline-none focus:border-gold-500";
  const labelClass = "block text-xs text-gray-500 mb-1";

  const VoucherPreview: React.FC<{
    voucher_no?: string;
    date: string;
    amount_dhs: number;
    amount_fils: number;
    paid_to: string;
    amount_in_words?: string;
    cash_or_cheque_no?: string;
    bank_name?: string;
    bank_date?: string;
    being?: string;
  }> = (p) => (
    <div
      className="bg-white text-black rounded-lg overflow-hidden shadow-lg relative"
      style={{ fontFamily: "'Cairo', 'Noto Sans Arabic', sans-serif" }}
    >
      <div className="p-6">
        {/* Header - gold bar */}
        <div className="bg-[#C9A84C] text-white px-6 py-4 -mx-6 -mt-6 mb-6 grid grid-cols-[1fr_auto] gap-4 items-start">
          <div>
            <p className="font-bold text-lg" dir="ltr">
              THE ROYAL BUILDER GENERAL CONTRACTING L.L.C S.P.C
            </p>
            <p className="font-semibold text-sm mt-1" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              ذي رويال بيلدر للمقاولات العامة - ذ.م.م - ش.ش. و
            </p>
          </div>
          <div className="text-right text-xs" dir="ltr">
            <p>+971 55 499 7178</p>
            <p>royalbuilderdxb@gmail.com</p>
            <p>Office 134-M-37 Musafah Abu Dhabi</p>
            <p>Office 101-Zalfa Building-Garhoud-Dubai</p>
          </div>
        </div>

        {/* Amount boxes + Title + No/Date row */}
        <div className="grid grid-cols-[auto_1fr_auto] gap-4 items-start mb-6">
          <div>
            <p className="text-xs mb-1">Dhs</p>
            <div className="border border-gray-400 rounded px-2 py-1 w-20 text-center font-semibold">{p.amount_dhs}</div>
            <p className="text-xs mt-1 mb-1">Fils</p>
            <div className="border border-gray-400 rounded px-2 py-1 w-20 text-center font-semibold">{String(p.amount_fils).padStart(2, "0")}</div>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg border-b-2 border-black pb-1" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              سند صرف
            </p>
            <p className="font-bold text-base mt-1">PAYMENT VOUCHER</p>
          </div>
          <div className="text-right text-sm">
            <p>No. {p.voucher_no || "______"}</p>
            <p>Date: {p.date}</p>
            <p dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              التاريخ: {p.date}
            </p>
          </div>
        </div>

        {/* Paid to */}
        <div className="mb-4">
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm font-semibold">Paid to Mr./M/s.</span>
            <span className="text-sm" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              المدفوع الى السيد / السادة
            </span>
          </div>
          <p className="border-b border-dotted border-gray-500 mt-1 pb-1">{p.paid_to || "________________"}</p>
        </div>

        {/* Sum of Dhs */}
        <div className="mb-4">
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm font-semibold">The Sum of Dhs.</span>
            <span className="text-sm" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              مبلغ قدره درهم
            </span>
          </div>
          <p className="border-b border-dotted border-gray-500 mt-1 pb-1">{p.amount_in_words || "________________"}</p>
        </div>

        {/* Cash/Cheque, Bank, Dated */}
        <div className="mb-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold">Cash/Cheque No.</p>
            <p className="border-b border-dotted border-gray-500">{p.cash_or_cheque_no || "______"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold">Bank</p>
            <p className="border-b border-dotted border-gray-500">{p.bank_name || "______"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold">Dated</p>
            <p className="border-b border-dotted border-gray-500">{p.bank_date || "______"}</p>
          </div>
        </div>
        <p className="text-xs text-right" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
          نقداً / شيك رقم
        </p>

        {/* Being */}
        <div className="mb-6">
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm font-semibold">Being</span>
            <span className="text-sm" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              وذلك عن
            </span>
          </div>
          <p className="border-b border-dotted border-gray-500 mt-1 pb-1">{p.being || "________________"}</p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 mt-8">
          <div>
            <p className="text-xs font-semibold">Receiver's Sign.</p>
            <p className="border-b border-dotted border-gray-500 mt-1 h-6"></p>
            <p className="text-xs mt-1" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              توقيع المستلم
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold">Signature.</p>
            <p className="border-b border-dotted border-gray-500 mt-1 h-6"></p>
            <p className="text-xs mt-1" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
              المحاسب
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (mode === "view" && current) {
    const pv = current;
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title={`Payment Voucher ${pv.voucher_no}`} subtitle="Payment Voucher" />
        <div className="p-8 space-y-4">
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/payment-vouchers")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={() => handleDownload(pv)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm"
            >
              <Download size={16} /> Download PDF
            </button>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-white hover:bg-dark-500 text-sm"
            >
              <Copy size={16} /> Copy Link
            </button>
          </div>
          <div className="card p-6">
            <VoucherPreview
              voucher_no={pv.voucher_no}
              date={pv.date}
              amount_dhs={pv.amount_dhs}
              amount_fils={pv.amount_fils}
              paid_to={pv.paid_to}
              amount_in_words={pv.amount_in_words}
              cash_or_cheque_no={pv.cash_or_cheque_no}
              bank_name={pv.bank_name}
              bank_date={pv.bank_date}
              being={pv.being}
            />
          </div>
        </div>
      </div>
    );
  }

  if (mode === "create") {
    const amountInWords = dhs > 0 || fils > 0 ? `${dhs} Dirhams${fils > 0 ? ` and ${fils} Fils` : ""}` : "";
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title="Create Payment Voucher" subtitle="New Payment Voucher" />
        <div className="p-8">
          <button
            onClick={() => navigate("/payment-vouchers")}
            className="mb-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="card p-6 space-y-4">
              <div>
                <label className={labelClass}>Date</label>
                <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div>
                <label className={labelClass}>Paid To (Mr./M/s.) *</label>
                <input className={inputClass} value={paid_to} onChange={(e) => setPaid_to(e.target.value)} placeholder="Recipient name" required />
              </div>
              <div>
                <label className={labelClass}>Amount (AED) - auto split into Dhs + Fils</label>
                <input
                  type="text"
                  className={inputClass}
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  placeholder="e.g. 1234.50"
                />
                {amountStr && (
                  <p className="text-xs text-gray-500 mt-1">
                    Dhs: {dhs} | Fils: {String(fils).padStart(2, "0")}
                  </p>
                )}
              </div>
              <div>
                <label className={labelClass}>Cash/Cheque No.</label>
                <input className={inputClass} value={cash_or_cheque_no} onChange={(e) => setCash_or_cheque_no(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Bank</label>
                <input className={inputClass} value={bank_name} onChange={(e) => setBank_name(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Bank Date</label>
                <input type="date" className={inputClass} value={bank_date} onChange={(e) => setBank_date(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Being (description)</label>
                <textarea className={inputClass} rows={3} value={being} onChange={(e) => setBeing(e.target.value)} />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-gold px-4 py-3 text-sm font-semibold">
                {loading ? "Saving..." : "Save Voucher"}
              </button>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4">Live Preview</h3>
              <VoucherPreview
                date={date}
                amount_dhs={dhs}
                amount_fils={fils}
                paid_to={paid_to}
                amount_in_words={amountInWords}
                cash_or_cheque_no={cash_or_cheque_no}
                bank_name={bank_name}
                bank_date={bank_date}
                being={being}
              />
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Payment Vouchers" subtitle="Payment Vouchers" />
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-500">{paymentVouchers.length} vouchers</p>
          <button
            onClick={() => navigate("/payment-vouchers/new")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm"
          >
            <Plus size={16} /> Create Voucher
          </button>
        </div>
        {loading && paymentVouchers.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Loading...</p>
        ) : error && paymentVouchers.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-red-400 mb-2">{error}</p>
            <p className="text-gray-500 text-sm mb-4">Check that the backend is running.</p>
            <button onClick={() => dispatch(fetchPaymentVouchers())} className="btn-gold px-4 py-2 text-sm">Retry</button>
          </div>
        ) : paymentVouchers.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">No payment vouchers yet.</p>
            <button onClick={() => navigate("/payment-vouchers/new")} className="mt-4 btn-gold px-4 py-2 text-sm">
              Create Payment Voucher
            </button>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-dark-600">
                <tr className="text-left text-gray-500 font-semibold">
                  <th className="px-4 py-3">Voucher No</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Paid To</th>
                  <th className="px-4 py-3">Amount (Dhs.Fils)</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {paymentVouchers.map((pv) => (
                  <tr key={pv.id} className="border-b border-dark-600 hover:bg-dark-700/30">
                    <td className="px-4 py-3 text-white font-semibold">{pv.voucher_no}</td>
                    <td className="px-4 py-3 text-gray-400">{pv.date}</td>
                    <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate">{pv.paid_to}</td>
                    <td className="px-4 py-3 text-white font-semibold">
                      {pv.amount_dhs}.{String(pv.amount_fils).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleView(pv.id)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-xs"
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentVouchers;
