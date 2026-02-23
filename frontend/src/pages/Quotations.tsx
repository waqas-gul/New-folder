import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchQuotations, fetchQuotationById, createQuotation, clearCurrent } from "../store/slices/quotationSlice";
import Header from "../components/shared/Header";
import { Plus, Trash2, Eye, Download, ArrowLeft, Copy } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";
import type { QuotationCreatePayload, QuotationType } from "../types";

const defaultLineItem = () => ({ description: "", amount: 0 });

const Quotations: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { quotations, current, loading, error } = useAppSelector((s) => s.quotation);
  const [mode, setMode] = useState<"list" | "create" | "view">("list");
  const [viewingId, setViewingId] = useState<number | null>(() => {
    if (!id || id === "new") return null;
    const n = parseInt(id, 10);
    return isNaN(n) ? null : n;
  });

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bill_to, setBill_to] = useState("");
  const [to_person, setTo_person] = useState("");
  const [invoice_reference_no, setInvoice_reference_no] = useState("");
  const [currency, setCurrency] = useState("AED");
  const [items, setItems] = useState([defaultLineItem()]);
  const [amount_in_words, setAmount_in_words] = useState("");
  const [prepared_by, setPrepared_by] = useState("");
  const [receiver_sign, setReceiver_sign] = useState("");
  const [company_sign, setCompany_sign] = useState("");

  useEffect(() => {
    dispatch(fetchQuotations());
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
      dispatch(fetchQuotationById(viewingId));
    }
    if (mode === "list") {
      dispatch(clearCurrent());
    }
  }, [mode, viewingId, dispatch]);

  const subtotal = useMemo(() => items.reduce((s, it) => s + (it.amount || 0), 0), [items]);

  const updateItem = (i: number, field: string, value: string | number) => {
    setItems((prev) => { const n = [...prev]; (n[i] as any)[field] = value; return n; });
  };

  const addLine = () => setItems((prev) => [...prev, defaultLineItem()]);
  const removeLine = (i: number) => { if (items.length > 1) setItems((prev) => prev.filter((_, idx) => idx !== i)); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.some((it) => !it.description.trim())) { toast.error("All items need description"); return; }
    const payload: QuotationCreatePayload = {
      date,
      bill_to: bill_to.trim() || undefined,
      to_person: to_person.trim() || undefined,
      invoice_reference_no: invoice_reference_no.trim() || undefined,
      currency,
      items: items.map((it) => ({ description: it.description, amount: it.amount || 0 })),
      amount_in_words: amount_in_words.trim() || undefined,
      prepared_by: prepared_by.trim() || undefined,
      receiver_sign: receiver_sign.trim() || undefined,
      company_sign: company_sign.trim() || undefined,
    };
    try {
      const result = await dispatch(createQuotation(payload)).unwrap();
      toast.success("Quotation created");
      navigate(`/quotations/${result.id}`);
    } catch (err: any) {
      toast.error(err || "Failed");
    }
  };

  const handleView = (quotationId: number) => {
    navigate(`/quotations/${quotationId}`);
  };

  const handleDownload = async (q: QuotationType) => {
    try {
      const res = await api.get(`/quotations/${q.id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${q.quotation_no}.pdf`;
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
    const url = `${window.location.origin}/quotations/${current?.id ?? viewingId}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied");
  };

  const resetForm = () => {
    setDate(new Date().toISOString().slice(0, 10));
    setBill_to("");
    setTo_person("");
    setInvoice_reference_no("");
    setCurrency("AED");
    setItems([defaultLineItem()]);
    setAmount_in_words("");
    setPrepared_by("");
    setReceiver_sign("");
    setCompany_sign("");
  };

  const inputClass = "w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white text-sm focus:outline-none focus:border-gold-500";
  const labelClass = "block text-xs text-gray-500 mb-1";

  if (mode === "view" && current) {
    const q = current;
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title={`Quotation ${q.quotation_no}`} subtitle="Quotation" />
        <div className="p-8 space-y-4">
          <div className="flex gap-3">
            <button onClick={() => navigate("/quotations")} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm">
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={() => handleDownload(q)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm">
              <Download size={16} /> Download PDF
            </button>
            <button onClick={handleCopyLink} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-white hover:bg-dark-500 text-sm">
              <Copy size={16} /> Copy Link
            </button>
          </div>
          <div className="card p-6">
            <div className="bg-white text-black rounded-lg p-6 font-sans text-sm">
              <div className="border-b-2 border-amber-600 pb-2 mb-4">
                <p className="font-bold text-amber-800">THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C</p>
                <p className="text-center font-bold text-lg mt-2">QUOTATION</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="font-semibold">Bill To:</p>
                  <p className="whitespace-pre-wrap">{q.bill_to || "-"}</p>
                  <p className="font-semibold mt-1">To:</p>
                  <p>{q.to_person || "-"}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">Date:</p>
                  <p>{q.date}</p>
                  <p className="font-semibold mt-1">Invoice No:</p>
                  <p>{q.invoice_reference_no || "-"}</p>
                </div>
              </div>
              <table className="w-full border-collapse border border-gray-300 text-xs">
                <thead>
                  <tr className="bg-black text-white">
                    <th className="border border-gray-400 p-1">SL No.</th>
                    <th className="border border-gray-400 p-1">Description</th>
                    <th className="border border-gray-400 p-1">Amount in AED</th>
                  </tr>
                </thead>
                <tbody>
                  {q.items.map((it) => (
                    <tr key={it.id} className="border-b border-gray-300">
                      <td className="border border-gray-300 p-1">{it.s_no}</td>
                      <td className="border border-gray-300 p-1">{it.description}</td>
                      <td className="border border-gray-300 p-1 text-right">{it.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 space-y-1">
                <p><span className="font-semibold">Amount In Words:</span> {q.amount_in_words || "-"}</p>
                <p><span className="font-semibold">Sub Total:</span> {q.currency} {q.subtotal.toFixed(2)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
                <div><p className="font-semibold">Receiver's Sign:</p><p>{q.receiver_sign || "-"}</p></div>
                <div><p className="font-semibold">For Company Sign:</p><p>{q.company_sign || "-"}</p></div>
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
        <Header title="Create Quotation" subtitle="New Quotation" />
        <div className="p-8">
          <button onClick={() => navigate("/quotations")} className="mb-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm">
            <ArrowLeft size={16} /> Back
          </button>
          <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="card p-6 space-y-4">
              <div><label className={labelClass}>Bill To</label><textarea className={inputClass} rows={2} value={bill_to} onChange={(e) => setBill_to(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required /></div>
                <div><label className={labelClass}>Currency</label><input className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)} /></div>
              </div>
              <div><label className={labelClass}>Invoice No (reference)</label><input className={inputClass} value={invoice_reference_no} onChange={(e) => setInvoice_reference_no(e.target.value)} /></div>
              <div><label className={labelClass}>To</label><input className={inputClass} value={to_person} onChange={(e) => setTo_person(e.target.value)} /></div>
              <h3 className="font-semibold text-white pt-2">Line Items</h3>
              {items.map((it, i) => (
                <div key={i} className="p-3 bg-dark-700 rounded-lg space-y-2">
                  <div className="flex justify-between"><span className="text-gray-400 text-sm">Item {i + 1}</span><button type="button" onClick={() => removeLine(i)} className="text-red-400"><Trash2 size={14} /></button></div>
                  <input className={inputClass} placeholder="Description" value={it.description} onChange={(e) => updateItem(i, "description", e.target.value)} />
                  <input type="number" step="0.01" min={0} className={inputClass} placeholder="Amount (AED)" value={it.amount || ""} onChange={(e) => updateItem(i, "amount", parseFloat(e.target.value) || 0)} />
                </div>
              ))}
              <button type="button" onClick={addLine} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-sm"><Plus size={16} /> Add line</button>
              <div><label className={labelClass}>Amount in Words</label><input className={inputClass} value={amount_in_words} onChange={(e) => setAmount_in_words(e.target.value)} /></div>
              <div><label className={labelClass}>Prepared By</label><input className={inputClass} value={prepared_by} onChange={(e) => setPrepared_by(e.target.value)} /></div>
              <div><label className={labelClass}>Receiver's Sign</label><input className={inputClass} value={receiver_sign} onChange={(e) => setReceiver_sign(e.target.value)} /></div>
              <div><label className={labelClass}>Company Sign</label><input className={inputClass} value={company_sign} onChange={(e) => setCompany_sign(e.target.value)} /></div>
              <button type="submit" disabled={loading} className="w-full btn-gold px-4 py-3 text-sm font-semibold">{loading ? "Saving..." : "Save Quotation"}</button>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4">Preview</h3>
              <div className="bg-white text-black rounded-lg p-6 font-sans text-sm">
                <div className="border-b-2 border-amber-600 pb-2 mb-4">
                  <p className="font-bold text-amber-800">THE ROYAL BUILDER GENERAL CONTRACTING L.L.C - S.P.C</p>
                  <p className="text-center font-bold text-lg mt-2">QUOTATION</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div><p className="font-semibold">Bill To:</p><p>{bill_to || "-"}</p><p className="font-semibold mt-1">To:</p><p>{to_person || "-"}</p></div>
                  <div className="text-right"><p className="font-semibold">Date:</p><p>{date}</p><p className="font-semibold mt-1">Invoice No:</p><p>{invoice_reference_no || "-"}</p></div>
                </div>
                <table className="w-full border-collapse border border-gray-300 text-xs">
                  <thead><tr className="bg-black text-white"><th className="border p-1">SL No.</th><th className="border p-1">Description</th><th className="border p-1">Amount in AED</th></tr></thead>
                  <tbody>
                    {items.map((it, i) => (
                      <tr key={i} className="border-b"><td className="border p-1">{i + 1}</td><td className="border p-1">{it.description || "-"}</td><td className="border p-1 text-right">{(it.amount || 0).toFixed(2)}</td></tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 font-semibold">Sub Total: {currency} {subtotal.toFixed(2)}</p>
                {amount_in_words && <p className="mt-1 text-xs">Amount in Words: {amount_in_words}</p>}
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Quotations" subtitle="Quotations" />
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-gray-500">{quotations.length} quotations</p>
          <button onClick={() => navigate("/quotations/new")} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-gradient text-dark-900 font-semibold text-sm">
            <Plus size={16} /> Create Quotation
          </button>
        </div>
        {loading && quotations.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Loading...</p>
        ) : error && quotations.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-red-400 mb-2">{error}</p>
            <p className="text-gray-500 text-sm mb-4">Check that the backend is running.</p>
            <button onClick={() => dispatch(fetchQuotations())} className="btn-gold px-4 py-2 text-sm">Retry</button>
          </div>
        ) : quotations.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">No quotations yet.</p>
            <button onClick={() => navigate("/quotations/new")} className="mt-4 btn-gold px-4 py-2 text-sm">Create Quotation</button>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-dark-600">
                <tr className="text-left text-gray-500 font-semibold">
                  <th className="px-4 py-3">Quotation No</th>
                  <th className="px-4 py-3">Bill To</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Subtotal</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {quotations.map((q) => (
                  <tr key={q.id} className="border-b border-dark-600 hover:bg-dark-700/30">
                    <td className="px-4 py-3 text-white font-semibold">{q.quotation_no}</td>
                    <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate">{q.bill_to || "-"}</td>
                    <td className="px-4 py-3 text-gray-400">{q.date}</td>
                    <td className="px-4 py-3 text-white font-semibold">{q.currency} {q.subtotal.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleView(q.id)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-600 text-gray-300 hover:bg-dark-500 text-xs">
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

export default Quotations;
