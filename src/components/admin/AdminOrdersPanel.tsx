import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Buyer, ExportOrder } from '../../types/index.ts';

interface AdminOrdersPanelProps {
  orders: ExportOrder[];
  buyers: Buyer[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const ORDER_STATUSES = ['Confirmed', 'Packing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Advance Paid', 'LC Issued', 'Paid'];

export const AdminOrdersPanel: React.FC<AdminOrdersPanelProps> = ({
  orders,
  buyers,
  authFetch,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState<Partial<ExportOrder> | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.orderStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderReference.toLowerCase().includes(q) ||
        o.buyerName.toLowerCase().includes(q) ||
        o.companyName.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const openNew = () => {
    setEditing({
      orderReference: '',
      buyerId: buyers[0]?.id ?? null,
      buyerName: buyers[0]?.contactPerson || '',
      companyName: buyers[0]?.companyName || '',
      products: [{ name: 'Alphonso Mango', quantity: '5 MT', unitPrice: 0 }],
      quantity: '5 MT',
      price: 12500,
      currency: 'USD',
      shippingDetails: {
        mode: 'Sea Reefer',
        incoterm: 'CIF',
        portOfLoading: 'Nhava Sheva (JNPT)',
        portOfDischarge: 'Jebel Ali, Dubai',
        containerOrFlight: '1 x 40ft Reefer',
        etd: '',
      },
      paymentStatus: 'Pending',
      orderStatus: 'Confirmed',
      notes: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    try {
      const isEdit = Boolean(editing.id);
      const res = await authFetch(isEdit ? `/api/orders/${editing.id}` : '/api/orders', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save order');
      setEditing(null);
      setFeedback('Export order saved successfully.');
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/orders/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback('Export order removed.');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Export Orders &amp; Shipments ({orders.length})
          </h2>
          <p className="text-sm text-[#747B74]">
            Track confirmed B2B export shipments, container details, and payment milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Export Order</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-[#F0FDFE] border border-[#0B4654]/20 text-[#0B4654] text-xs font-medium rounded-sm flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#153D2C]/12 rounded-sm p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1 bg-[#F7F8F4] p-1 rounded-sm">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm ${
              statusFilter === 'all' ? 'bg-[#153D2C] text-white' : 'text-[#747B74]'
            }`}
          >
            All ({orders.length})
          </button>
          {ORDER_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm ${
                statusFilter === st ? 'bg-[#153D2C] text-white' : 'text-[#747B74]'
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
          placeholder="Search order reference, buyer, company..."
          className="md:w-72 px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
        />
      </div>

      <div className="bg-white border border-[#153D2C]/12 rounded-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#747B74]">
            No export orders yet. Convert an enquiry or click &ldquo;New Export Order&rdquo;.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F8F4] text-left text-xs font-semibold text-[#747B74]">
              <tr>
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Buyer / Company</th>
                <th className="px-4 py-3">Produce &amp; Quantity</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#153D2C]/10">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#F7F8F4]/50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#0B4654]">
                    {o.orderReference}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#153D2C]">{o.companyName}</p>
                    <p className="text-xs text-[#747B74]">{o.buyerName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {(o.products || []).map((p) => p.name).join(', ') || 'Produce Shipment'}
                    </p>
                    <p className="text-xs text-[#747B74] tabular-nums">
                      {o.quantity} · {o.shippingDetails?.portOfDischarge || 'International'}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                    {o.currency} {Number(o.price || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{o.paymentStatus}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-sm bg-[#FAF0ED] text-[#FF6D45]">
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditing(o)}
                      className="text-xs font-semibold text-[#153D2C] hover:underline"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(o.id)}
                      className="text-xs text-red-700 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-sm max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-lg font-bold text-[#153D2C]">
                {editing.id ? `Order ${editing.orderReference}` : 'Create Export Order'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {buyers.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Link Buyer Profile</label>
                  <select
                    value={editing.buyerId ?? ''}
                    onChange={(e) => {
                      const bId = e.target.value ? Number(e.target.value) : null;
                      const b = buyers.find((item) => item.id === bId);
                      setEditing({
                        ...editing,
                        buyerId: bId,
                        ...(b
                          ? { buyerName: b.contactPerson, companyName: b.companyName }
                          : {}),
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                  >
                    <option value="">Manual Buyer Details</option>
                    {buyers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.companyName} ({b.contactPerson} · {b.country})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  value={editing.companyName || ''}
                  onChange={(e) => setEditing({ ...editing, companyName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Buyer Name *</label>
                <input
                  type="text"
                  required
                  value={editing.buyerName || ''}
                  onChange={(e) => setEditing({ ...editing, buyerName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Products Summary</label>
                <input
                  type="text"
                  value={(editing.products || []).map((p) => p.name).join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      products: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((name) => ({ name, quantity: editing.quantity || '1 Container' })),
                    })
                  }
                  placeholder="Alphonso Mango, Cavendish Banana"
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Quantity *</label>
                <input
                  type="text"
                  required
                  value={editing.quantity || ''}
                  onChange={(e) => setEditing({ ...editing, quantity: e.target.value })}
                  placeholder="e.g. 1 x 40ft Reefer (18 MT)"
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Total Value</label>
                <input
                  type="number"
                  min={0}
                  value={editing.price ?? 0}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Currency</label>
                <select
                  value={editing.currency || 'USD'}
                  onChange={(e) => setEditing({ ...editing, currency: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  <option value="USD">USD</option>
                  <option value="AED">AED</option>
                  <option value="EUR">EUR</option>
                  <option value="INR">INR</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Status</label>
                <select
                  value={editing.paymentStatus || 'Pending'}
                  onChange={(e) => setEditing({ ...editing, paymentStatus: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Order Status</label>
                <select
                  value={editing.orderStatus || 'Confirmed'}
                  onChange={(e) => setEditing({ ...editing, orderStatus: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  {ORDER_STATUSES.map((os) => (
                    <option key={os} value={os}>
                      {os}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-[#153D2C]/10 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Freight Mode</label>
                <input
                  type="text"
                  value={editing.shippingDetails?.mode || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      shippingDetails: { ...(editing.shippingDetails || {}), mode: e.target.value },
                    })
                  }
                  placeholder="Sea Reefer / Air Cargo"
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Port of Discharge</label>
                <input
                  type="text"
                  value={editing.shippingDetails?.portOfDischarge || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      shippingDetails: {
                        ...(editing.shippingDetails || {}),
                        portOfDischarge: e.target.value,
                      },
                    })
                  }
                  placeholder="Jebel Ali, Dubai"
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ETD Date</label>
                <input
                  type="date"
                  value={editing.shippingDetails?.etd || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      shippingDetails: { ...(editing.shippingDetails || {}), etd: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Order &amp; Logistics Notes</label>
              <textarea
                rows={2}
                value={editing.notes || ''}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#153D2C]/10">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm hover:bg-[#34764A]"
              >
                {saving ? 'Saving...' : 'Save Order'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
