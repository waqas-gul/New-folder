import React, { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchInvoices, fetchInvoiceById, createInvoice, clearCurrent } from "../store/slices/invoiceSlice";
import Header from "../components/shared/Header";
import { Plus, Trash2, Eye, Download, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";
import type { InvoiceCreatePayload, InvoiceType } from "../types";

const defaultLineItem = () => ({ description: "", quantity: 1, rate: 0, per: "Unit", vat_percent: 5 });

function lineTotal(qty: number, rate: number, vatPercent: number) {
  const amount = qty * rate;
  const vat = amount * (vatPercent / 100);
  return { amount, vat_amount: vat, total: amount + vat };
}

const Invoices: React.FC = () => {
  const dispatch = useAppDispatch();
  const { invoices, current, loading, error } = useAppSelector((s) => s.invoice);
  const [mode, setMode] = useState<"list" | "create" | "view">("list");
  const [viewingId, setViewingId] = useState<number | null>(null);

  const [customer_name, setCustomer_name] = useState("");
  const [customer_trn_no, setCustomer_trn_no] = useState("");
  const [bill_to_address, setBill_to_address] = useState("");
  const [phone, setPhone] = useState("");
  const [project_number, setProject_number] = useState("");
  const [invoice_date, setInvoice_date] = useState(new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState("AED");
  const [items, setItems] = useState([defaultLineItem()]);
  const [amount_in_words, setAmount_in_words] = useState("");
  const [payment_terms, setPayment_terms] = useState("");
  const [prepared_by, setPrepared_by] = useState("");
  const [authorized_by, setAuthorized_by] = useState("");

  useEffect(() => {
    dispatch(fetchInvoices());
  }, [dispatch]);

  useEffect(() => {
    if (mode === "view" && viewingId) {
      dispatch(fetchInvoiceById(viewingId));
    }
    if (mode === "list") {
      dispatch(clearCurrent());
    }
  }, [mode, viewingId, dispatch]);

  const computedItems = useMemo(() => {
    return items.map((it, i) => ({ ...it, s_no: i + 1, ...lineTotal(it.quantity, it.rate, it.vat_percent) }));
  }, [items]);

  const { subtotal, vat_total, total_incl_vat } = useMemo(() => {
    let st = 0, vt = 0;
    computedItems.forEach((it) => { st += it.amount; vt += it.vat_amount; });
    return { subtotal: st, vat_total: vt, total_incl_vat: st + vt };
  }, [computedItems]);

  const updateItem = (i: number, field: string, value: string | number) => {
    setItems((prev) => { const n = [...prev]; (n[i] as any)[field] = value; return n; });
  };

  const addLine = () => setItems((prev) => [...prev, defaultLineItem()]);
  const removeLine = (i: number) => { if (items.length > 1) setItems((prev) => prev.filter((_, idx) => idx !== i)); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer_name.trim()) { toast.error("Customer name required"); return; }
    if (items.some((it) => !it.description.trim())) { toast.error("All items need description"); return; }
    const payload: InvoiceCreatePayload = {
      customer_name: customer_name.trim(),
      customer_trn_no: customer_trn_no.trim() || undefined,
      bill_to_address: bill_to_address.trim() || undefined,
      phone: phone.trim() || undefined,
      project_number: project_number.trim() || undefined,
      invoice_date,
      currency,
      items: items.map((it) => ({ description: it.description, quantity: it.quantity, rate: it.rate, per: it.per, vat_percent: it.vat_percent })),
      amount_in_words: amount_in_words.trim() || undefined,
      payment_terms: payment_terms.trim() || undefined,
      prepared_by: prepared_by.trim() || undefined,
      authorized_by: authorized_by.trim() || undefined,
    };
    try {
      const result = await dispatch(createInvoice(payload)).unwrap();
      toast.success("Invoice created");
      setMode("view");
      setViewingId(result.id);
    } catch (err: any) {
      toast.error(err || "Failed");
    }
  };

  const handleView = (id: number) => {
    setViewingId(id);
    setMode("view");
  };

  const handleDownload = async (inv: InvoiceType) => {
    try {
      const res = await api.get(`/invoices/${inv.id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${inv.invoice_no}.pdf`;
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

  const resetForm = () => {
    setCustomer_name("");
    setCustomer_trn_no("");
    setBill_to_address("");
    setPhone("");
    setProject_number("");
    setInvoice_date(new Date().toISOString().slice(0, 10));
    setCurrency("AED");
    setItems([defaultLineItem()]);
    setAmount_in_words("");
    setPayment_terms("");
    setPrepared_by("");
    setAuthorized_by("");
  };

  const inputClass = "w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white text-sm focus:outline-none focus:border-gold-500";
  const labelClass = "block text-xs text-gray-500 mb-1";

  if (mode === "view" && current) {
    const inv = current;
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title={`Invoice ${inv.invoice_no}`} subtitle="Tax Invoice" />
        <div className="p-8 space-y-4">
          <div className="flex gap-3">
            <button onClick={() => { setMode("list"); setViewingId(null); }} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm">
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={() => handleDownload(inv)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm">
              <Download size={16} /> Download PDF
            </button>
          </div>
          <div className="card p-6">
            <div className="bg-white text-black rounded-lg p-6 font-sans text-sm">
              <div className="border-b-2 border-amber-600 pb-2 mb-4">
                <p className="font-bold text-amber-800">THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C</p>
                <p className="text-center font-bold text-lg mt-2">TAX INVOICE</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="font-semibold">Customer:</p>
                  <p>{inv.customer_name}</p>
                  <p className="font-semibold mt-1">Bill To:</p>
                  <p className="whitespace-pre-wrap">{inv.bill_to_address || "-"}</p>
                  <p className="font-semibold mt-1">Phone:</p>
                  <p>{inv.phone || "-"}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">Invoice No:</p>
                  <p>{inv.invoice_no}</p>
                  <p className="font-semibold mt-1">Date:</p>
                  <p>{inv.invoice_date}</p>
                  <p className="font-semibold mt-1">Currency:</p>
                  <p>{inv.currency}</p>
                </div>
              </div>
              <table className="w-full border-collapse border border-gray-300 text-xs">
                <thead>
                  <tr className="bg-amber-600 text-white">
                    <th className="border border-gray-400 p-1">Sl.</th>
                    <th className="border border-gray-400 p-1">Description</th>
                    <th className="border border-gray-400 p-1">Qty</th>
                    <th className="border border-gray-400 p-1">Rate</th>
                    <th className="border border-gray-400 p-1">VAT %</th>
                    <th className="border border-gray-400 p-1">Amount</th>
                    <th className="border border-gray-400 p-1">VAT</th>
                    <th className="border border-gray-400 p-1">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {inv.items.map((it) => (
                    <tr key={it.id} className="border-b border-gray-300">
                      <td className="border border-gray-300 p-1">{it.s_no}</td>
                      <td className="border border-gray-300 p-1">{it.description}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.quantity}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.rate.toFixed(2)}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.vat_percent}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.amount.toFixed(2)}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.vat_amount.toFixed(2)}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 text-right">
                <p><span className="font-semibold">Total (Incl. VAT):</span> {inv.currency} {inv.total_incl_vat.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "create") {
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title="Create Invoice" subtitle="New Tax Invoice" />
        <div className="p-8">
          <button onClick={() => { setMode("list"); resetForm(); }} className="mb-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm">
            <ArrowLeft size={16} /> Back
          </button>
          <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="card p-6 space-y-4">
              <div><label className={labelClass}>Customer Name *</label><input className={inputClass} value={customer_name} onChange={(e) => setCustomer_name(e.target.value)} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={invoice_date} onChange={(e) => setInvoice_date(e.target.value)} /></div>
                <div><label className={labelClass}>Currency</label><input className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)} /></div>
              </div>
              <div><label className={labelClass}>Bill To</label><textarea className={inputClass} rows={2} value={bill_to_address} onChange={(e) => setBill_to_address(e.target.value)} /></div>
              <div><label className={labelClass}>Phone</label><input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div><label className={labelClass}>Project Number</label><input className={inputClass} value={project_number} onChange={(e) => setProject_number(e.target.value)} /></div>
              <h3 className="font-semibold text-white pt-2">Line Items</h3>
              {items.map((it, i) => (
                <div key={i} className="p-3 bg-dark-700 rounded-lg space-y-2">
                  <div className="flex justify-between"><span className="text-gray-400 text-sm">Item {i + 1}</span><button type="button" onClick={() => removeLine(i)} className="text-red-400"><Trash2 size={14} /></button></div>
                  <input className={inputClass} placeholder="Description" value={it.description} onChange={(e) => updateItem(i, "description", e.target.value)} />
                  <div className="grid grid-cols-4 gap-2">
                    <input type="number" step="any" min={0} className={inputClass} placeholder="Qty" value={it.quantity || ""} onChange={(e) => updateItem(i, "quantity", parseFloat(e.target.value) || 0)} />
                    <input type="number" step="0.01" min={0} className={inputClass} placeholder="Rate" value={it.rate || ""} onChange={(e) => updateItem(i, "rate", parseFloat(e.target.value) || 0)} />
                    <input className={inputClass} placeholder="Per" value={it.per} onChange={(e) => updateItem(i, "per", e.target.value)} />
                    <input type="number" step="0.01" min={0} className={inputClass} placeholder="VAT %" value={it.vat_percent ?? ""} onChange={(e) => updateItem(i, "vat_percent", parseFloat(e.target.value) || 0)} />
                  </div>
                </div>
              ))}
              <button type="button" onClick={addLine} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm"><Plus size={16} /> Add line</button>
              <div><label className={labelClass}>Amount in Words</label><input className={inputClass} value={amount_in_words} onChange={(e) => setAmount_in_words(e.target.value)} /></div>
              <div><label className={labelClass}>Payment Terms</label><input className={inputClass} value={payment_terms} onChange={(e) => setPayment_terms(e.target.value)} /></div>
              <div><label className={labelClass}>Prepared By</label><input className={inputClass} value={prepared_by} onChange={(e) => setPrepared_by(e.target.value)} /></div>
              <button type="submit" disabled={loading} className="w-full btn-gold px-4 py-3 text-sm font-semibold">{loading ? "Saving..." : "Save Invoice"}</button>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4">Preview</h3>
              <div className="bg-white text-black rounded-lg p-6 font-sans text-sm">
                <div className="border-b-2 border-amber-600 pb-2 mb-4">
                  <p className="font-bold text-amber-800">THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C</p>
                  <p className="text-center font-bold text-lg mt-2">TAX INVOICE</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div><p className="font-semibold">Customer:</p><p>{customer_name || "-"}</p><p className="font-semibold mt-1">Bill To:</p><p>{bill_to_address || "-"}</p></div>
                  <div className="text-right"><p className="font-semibold">Date:</p><p>{invoice_date}</p><p className="font-semibold mt-1">Currency:</p><p>{currency}</p></div>
                </div>
                <table className="w-full border-collapse border border-gray-300 text-xs">
                  <thead><tr className="bg-amber-600 text-white"><th className="border p-1">Sl.</th><th className="border p-1">Description</th><th className="border p-1">Qty</th><th className="border p-1">Rate</th><th className="border p-1">VAT %</th><th className="border p-1">Amount</th><th className="border p-1">Total</th></tr></thead>
                  <tbody>
                    {computedItems.map((it, i) => (
                      <tr key={i} className="border-b"><td className="border p-1">{it.s_no}</td><td className="border p-1">{it.description || "-"}</td><td className="border p-1 text-right">{it.quantity}</td><td className="border p-1 text-right">{it.rate.toFixed(2)}</td><td className="border p-1 text-right">{it.vat_percent}</td><td className="border p-1 text-right">{it.amount.toFixed(2)}</td><td className="border p-1 text-right">{it.total.toFixed(2)}</td></tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 text-right font-semibold">Total: {currency} {total_incl_vat.toFixed(2)}</p>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Invoices" subtitle="Tax Invoices" />
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-500">{invoices.length} invoices</p>
          <button onClick={() => setMode("create")} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm">
            <Plus size={16} /> Create Invoice
          </button>
        </div>
        {loading && invoices.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Loading...</p>
        ) : error && invoices.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-red-400 mb-2">{error}</p>
            <p className="text-gray-500 text-sm mb-4">Check that the backend is running.</p>
            <button onClick={() => dispatch(fetchInvoices())} className="btn-gold px-4 py-2 text-sm">Retry</button>
          </div>
        ) : invoices.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">No invoices yet.</p>
            <button onClick={() => setMode("create")} className="mt-4 btn-gold px-4 py-2 text-sm">Create Invoice</button>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-dark-600">
                <tr className="text-left text-gray-500 font-semibold">
                  <th className="px-4 py-3">Invoice No</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-dark-600 hover:bg-dark-700/30">
                    <td className="px-4 py-3 text-white font-semibold">{inv.invoice_no}</td>
                    <td className="px-4 py-3 text-gray-400">{inv.customer_name}</td>
                    <td className="px-4 py-3 text-gray-400">{inv.invoice_date}</td>
                    <td className="px-4 py-3 text-white font-semibold">{inv.currency} {inv.total_incl_vat.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleView(inv.id)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-xs">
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

export default Invoices;
