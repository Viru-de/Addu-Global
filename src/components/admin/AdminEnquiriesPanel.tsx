import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Mail, MessageCircle, X } from 'lucide-react';
import { Enquiry } from '../../types/index.ts';

interface AdminEnquiriesPanelProps {
  mode: 'enquiries' | 'customers';
  enquiries: Enquiry[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const STATUSES: Enquiry['status'][] = [
  'New',
  'Contacted',
  'Quoted',
  'Negotiation',
  'Converted',
  'Closed',
];

export const AdminEnquiriesPanel: React.FC<AdminEnquiriesPanelProps> = ({
  mode,
  enquiries,
  authFetch,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [status, setStatus] = useState<Enquiry['status']>('New');
  const [saving, setSaving] = useState(false);

  // Convert Enquiry -> Export Order state
  const [convertOpen, setConvertOpen] = useState(false);
  const [orderPrice, setOrderPrice] = useState('12000');
  const [orderCurrency, setOrderCurrency] = useState('USD');
  const [orderQuantity, setOrderQuantity] = useState('');
  const [orderShippingMode, setOrderShippingMode] = useState('Sea Reefer');
  const [orderPaymentStatus, setOrderPaymentStatus] = useState('Pending');
  const [converting, setConverting] = useState(false);
  const [convertFeedback, setConvertFeedback] = useState<string | null>(null);

  const openEnquiry = async (enq: Enquiry) => {
    setSelected(enq);
    setNotes(enq.internalNotes || '');
    setFollowUpDate(enq.followUpDate || '');
    setStatus(enq.status);
    if (!enq.isRead) {
      await authFetch(`/api/admin/enquiries/${enq.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });
      await onRefresh();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await authFetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          internalNotes: notes,
          followUpDate,
          isRead: true,
        }),
      });
      setSelected(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    const res = await authFetch('/api/admin/enquiries/export-csv');
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'addu-global-enquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q) ||
        e.productName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, search]);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        companyName: string;
        fullName: string;
        email: string;
        whatsappNumber: string;
        country: string;
        count: number;
        latestStatus: string;
        lastDate: string;
      }
    >();
    for (const e of enquiries) {
      const key = `${e.email.toLowerCase()}|${e.companyName.toLowerCase()}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          key,
          companyName: e.companyName,
          fullName: e.fullName,
          email: e.email,
          whatsappNumber: e.whatsappNumber,
          country: e.country,
          count: 1,
          latestStatus: e.status,
          lastDate: e.createdAt,
        });
      } else {
        existing.count += 1;
      }
    }
    return Array.from(map.values());
  }, [enquiries]);

  if (mode === 'customers') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            International B2B Buyers &amp; Customers
          </h2>
          <p className="text-sm text-[#1C2921]/70">
            Directory consolidated from incoming export enquiries.
          </p>
        </div>

        <div className="bg-white border border-[#153D2C]/12 rounded-lg overflow-x-auto">
          {customers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#1C2921]/70">
              No wholesale buyer records yet. Submitted export enquiries will appear here automatically.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#F7F6EF] text-left text-xs font-semibold text-[#1C2921]/70">
                <tr>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Contact Person</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Enquiries</th>
                  <th className="px-4 py-3">Latest Stage</th>
                  <th className="px-4 py-3 text-right">Reach Out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#153D2C]/10">
                {customers.map((c) => {
                  const cleanWa = c.whatsappNumber.replace(/[^0-9]/g, '');
                  return (
                    <tr key={c.key} className="hover:bg-[#F7F6EF]/40">
                      <td className="px-4 py-3 font-semibold text-[#153D2C]">
                        {c.companyName}
                      </td>
                      <td className="px-4 py-3">
                        <p>{c.fullName}</p>
                        <p className="text-xs text-[#1C2921]/60">{c.email}</p>
                      </td>
                      <td className="px-4 py-3">{c.country}</td>
                      <td className="px-4 py-3 tabular-nums">{c.count}</td>
                      <td className="px-4 py-3 text-xs font-semibold">{c.latestStatus}</td>
                      <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#39834B] hover:underline"
                        >
                          WhatsApp
                        </a>
                        <a
                          href={`mailto:${c.email}`}
                          className="text-xs font-semibold text-[#153D2C] hover:underline"
                        >
                          Email
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Export Enquiries &amp; Lead Pipeline
          </h2>
          <p className="text-sm text-[#1C2921]/70">
            Track buyer quotation requests, update follow-ups, and export leads to CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-md hover:bg-[#39834B] inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Enquiries CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#153D2C]/12 rounded-lg p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1 bg-[#F7F6EF] p-1 rounded-md">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded ${
              statusFilter === 'all' ? 'bg-[#153D2C] text-white' : 'text-[#1C2921]/75'
            }`}
          >
            All ({enquiries.length})
          </button>
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded ${
                statusFilter === st ? 'bg-[#153D2C] text-white' : 'text-[#1C2921]/75'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search buyer, company, country, product..."
          className="lg:w-72 px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-md"
        />
      </div>

      {/* Enquiries Table */}
      <div className="bg-white border border-[#153D2C]/12 rounded-lg overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#1C2921]/70">
            No export enquiries match this filter yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F6EF] text-left text-xs font-semibold text-[#1C2921]/70">
              <tr>
                <th className="px-4 py-3">Buyer / Company</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Product &amp; Quantity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Follow-Up</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#153D2C]/10">
              {filtered.map((enq) => (
                <tr
                  key={enq.id}
                  onClick={() => openEnquiry(enq)}
                  className={`cursor-pointer hover:bg-[#F7F6EF]/50 ${
                    !enq.isRead ? 'bg-[#D6A64F]/8 font-medium' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#153D2C]">
                      {enq.fullName}{' '}
                      {!enq.isRead && (
                        <span className="text-[11px] text-[#D6A64F] font-bold">· Unread</span>
                      )}
                    </p>
                    <p className="text-xs text-[#1C2921]/65">{enq.companyName}</p>
                  </td>
                  <td className="px-4 py-3">{enq.country}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#153D2C]">{enq.productName}</p>
                    <p className="text-xs text-[#1C2921]/65 tabular-nums">
                      {enq.requiredQuantity} · {enq.packagingPreference}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{enq.status}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-[#1C2921]/70">
                    {enq.followUpDate || '—'}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEnquiry(enq);
                      }}
                      className="text-xs font-semibold text-[#153D2C] hover:underline"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {convertFeedback && (
        <div className="p-3 bg-[#F0FDFE] border border-[#0B4654]/20 text-[#0B4654] text-xs font-medium rounded-sm flex items-center justify-between">
          <span>{convertFeedback}</span>
          <button type="button" onClick={() => setConvertFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Enquiry Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between border-b border-[#153D2C]/10 pb-4">
              <div>
                <p className="text-xs text-[#39834B] font-medium">
                  {selected.enquiryReference || `Enquiry #${selected.id}`} · Source: {selected.source}
                </p>
                <h3 className="text-xl font-bold text-[#153D2C] mt-0.5">
                  {selected.fullName} — {selected.companyName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded hover:bg-[#F7F6EF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F7F6EF] p-4 rounded-md">
              <div>
                <span className="text-xs text-[#1C2921]/60 block">Product</span>
                <span className="font-semibold text-[#153D2C]">{selected.productName}</span>
              </div>
              <div>
                <span className="text-xs text-[#1C2921]/60 block">Destination Country</span>
                <span className="font-semibold">{selected.country}</span>
              </div>
              <div>
                <span className="text-xs text-[#1C2921]/60 block">Quantity</span>
                <span className="font-semibold tabular-nums">{selected.requiredQuantity}</span>
              </div>
              <div>
                <span className="text-xs text-[#1C2921]/60 block">Packaging</span>
                <span className="font-semibold">{selected.packagingPreference}</span>
              </div>
              <div>
                <span className="text-xs text-[#1C2921]/60 block">Email</span>
                <span>{selected.email}</span>
              </div>
              <div>
                <span className="text-xs text-[#1C2921]/60 block">WhatsApp</span>
                <span className="tabular-nums">{selected.whatsappNumber}</span>
              </div>
            </div>

            {selected.message && (
              <div>
                <p className="text-xs font-semibold text-[#1C2921]/70 mb-1">Buyer Message</p>
                <p className="text-sm bg-[#F7F6EF]/60 p-3 rounded border border-[#153D2C]/10">
                  {selected.message}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Lead Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Enquiry['status'])}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Follow-Up Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Internal Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Quote sent, freight estimate details, buyer preferences..."
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#153D2C]/10">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${selected.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Hello ${selected.fullName}, regarding your Addu Global export enquiry for ${selected.productName} (${selected.requiredQuantity}) to ${selected.country}...`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-[#39834B] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Buyer</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    `Addu Global Export Quotation – ${selected.productName}`
                  )}`}
                  className="px-3 py-2 border border-[#153D2C]/20 text-[#153D2C] text-xs font-semibold rounded-md inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Buyer</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selected.status !== 'Converted' && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderQuantity(selected.requiredQuantity);
                      setConvertOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#FF6D45] text-white text-xs font-semibold rounded-md hover:bg-[#0B4654]"
                  >
                    Convert to Export Order
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/enquiries/${selected.id}`, {
                      method: 'DELETE',
                    });
                    setSelected(null);
                    await onRefresh();
                  }}
                  className="px-3 py-2 text-xs text-red-700 font-semibold hover:underline"
                >
                  Delete
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-[#153D2C] text-white text-sm font-semibold rounded-md hover:bg-[#39834B]"
                >
                  {saving ? 'Saving...' : 'Save Updates'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Transactional Convert Enquiry -> Export Order Modal */}
      {selected && convertOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-base font-bold text-[#153D2C]">
                Convert {selected.enquiryReference || `#${selected.id}`} to Export Order
              </h3>
              <button type="button" onClick={() => setConvertOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#4D6459]">
              This runs an atomic database transaction to link or register{' '}
              <strong>{selected.companyName}</strong> in Buyers, create an active Export Order, and mark this enquiry as Converted.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Confirmed Quantity</label>
                <input
                  type="text"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Order Price</label>
                  <input
                    type="number"
                    min={0}
                    value={orderPrice}
                    onChange={(e) => setOrderPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Currency</label>
                  <select
                    value={orderCurrency}
                    onChange={(e) => setOrderCurrency(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                  >
                    <option value="USD">USD</option>
                    <option value="AED">AED</option>
                    <option value="EUR">EUR</option>
                    <option value="INR">INR</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Freight Mode</label>
                  <input
                    type="text"
                    value={orderShippingMode}
                    onChange={(e) => setOrderShippingMode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Status</label>
                  <select
                    value={orderPaymentStatus}
                    onChange={(e) => setOrderPaymentStatus(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Advance Paid">Advance Paid</option>
                    <option value="LC Issued">LC Issued</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConvertOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={converting}
                onClick={async () => {
                  setConverting(true);
                  try {
                    const res = await authFetch(`/api/enquiries/${selected.id}/convert-order`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        price: Number(orderPrice) || 0,
                        currency: orderCurrency,
                        quantity: orderQuantity || selected.requiredQuantity,
                        paymentStatus: orderPaymentStatus,
                        shippingDetails: {
                          mode: orderShippingMode,
                          portOfDischarge: selected.country,
                        },
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Conversion failed');
                    setConvertOpen(false);
                    setSelected(null);
                    setConvertFeedback(
                      `Created Export Order ${data.order?.orderReference || ''} and linked buyer account.`
                    );
                    await onRefresh();
                  } catch (err: any) {
                    setConvertFeedback(err.message || 'Conversion failed');
                  } finally {
                    setConverting(false);
                  }
                }}
                className="px-4 py-2 bg-[#FF6D45] text-white text-xs font-semibold rounded-sm hover:bg-[#0B4654]"
              >
                {converting ? 'Converting...' : 'Confirm & Create Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
