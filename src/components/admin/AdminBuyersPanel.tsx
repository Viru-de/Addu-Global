import React, { useMemo, useState } from 'react';
import { ExternalLink, Mail, MessageCircle, Plus, Trash2, X } from 'lucide-react';
import { Buyer } from '../../types/index.ts';

interface AdminBuyersPanelProps {
  buyers: Buyer[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const BUYER_STATUSES = ['Active', 'VIP', 'Prospect', 'Inactive'];

export const AdminBuyersPanel: React.FC<AdminBuyersPanelProps> = ({
  buyers,
  authFetch,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState<Partial<Buyer> | null>(null);
  const [newFollowUp, setNewFollowUp] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buyers.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.companyName.toLowerCase().includes(q) ||
        b.contactPerson.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    });
  }, [buyers, search, statusFilter]);

  const openNew = () => {
    setNewFollowUp('');
    setEditing({
      companyName: '',
      contactPerson: '',
      country: 'Dubai, UAE',
      city: '',
      email: '',
      whatsappNumber: '',
      website: '',
      businessType: 'Importer & Wholesaler',
      interestedProducts: [],
      status: 'Active',
      notes: '',
      followUpHistory: [],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    try {
      const history = [...(editing.followUpHistory || [])];
      if (newFollowUp.trim()) {
        history.unshift({
          date: new Date().toISOString().slice(0, 10),
          note: newFollowUp.trim(),
        });
      }
      const payload = { ...editing, followUpHistory: history };
      const isEdit = Boolean(editing.id);
      const res = await authFetch(isEdit ? `/api/buyers/${editing.id}` : '/api/buyers', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save buyer');
      setEditing(null);
      setNewFollowUp('');
      setFeedback('Importer / buyer record saved to database.');
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/buyers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback('Buyer removed.');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Importers &amp; Wholesale Buyers ({buyers.length})
          </h2>
          <p className="text-sm text-[#747B74]">
            Manage international wholesale importers, preferred produce, and follow-up history.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Buyer / Importer</span>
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
            All ({buyers.length})
          </button>
          {BUYER_STATUSES.map((st) => (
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
          placeholder="Search company, contact, country..."
          className="md:w-72 px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
        />
      </div>

      <div className="bg-white border border-[#153D2C]/12 rounded-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#747B74]">
            No buyers match this filter. Click &ldquo;Add Buyer / Importer&rdquo; or convert an enquiry.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F8F4] text-left text-xs font-semibold text-[#747B74]">
              <tr>
                <th className="px-4 py-3">Company &amp; Type</th>
                <th className="px-4 py-3">Contact Person</th>
                <th className="px-4 py-3">Country / City</th>
                <th className="px-4 py-3">Interested Produce</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#153D2C]/10">
              {filtered.map((b) => {
                const cleanWa = (b.whatsappNumber || '').replace(/[^0-9]/g, '');
                return (
                  <tr key={b.id} className="hover:bg-[#F7F8F4]/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#153D2C]">{b.companyName}</p>
                      <p className="text-xs text-[#747B74]">{b.businessType}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.contactPerson}</p>
                      <p className="text-xs text-[#747B74]">{b.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{b.country}</p>
                      {b.city && <p className="text-xs text-[#747B74]">{b.city}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4D6459]">
                      {(b.interestedProducts || []).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-sm bg-[#F0FDFE] text-[#0B4654]">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      {cleanWa && (
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#34764A] hover:underline inline-flex items-center gap-0.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href={`mailto:${b.email}`}
                        className="text-xs font-semibold text-[#0B4654] hover:underline inline-flex items-center gap-0.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setNewFollowUp('');
                          setEditing(b);
                        }}
                        className="text-xs font-semibold text-[#153D2C] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        className="text-xs text-red-700 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                );
              })}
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
                {editing.id ? 'Edit Importer / Buyer' : 'New Importer / Buyer'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <label className="block text-xs font-semibold mb-1">Contact Person *</label>
                <input
                  type="text"
                  required
                  value={editing.contactPerson || ''}
                  onChange={(e) => setEditing({ ...editing, contactPerson: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Country *</label>
                <input
                  type="text"
                  required
                  value={editing.country || ''}
                  onChange={(e) => setEditing({ ...editing, country: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">City</label>
                <input
                  type="text"
                  value={editing.city || ''}
                  onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editing.email || ''}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={editing.whatsappNumber || ''}
                  onChange={(e) => setEditing({ ...editing, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Business Type</label>
                <select
                  value={editing.businessType || 'Importer & Wholesaler'}
                  onChange={(e) => setEditing({ ...editing, businessType: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  <option value="Importer & Wholesaler">Importer &amp; Wholesaler</option>
                  <option value="Supermarket Chain">Supermarket Chain</option>
                  <option value="Foodservice & Hospitality">Foodservice &amp; Hospitality</option>
                  <option value="Wholesale Broker">Wholesale Broker</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select
                  value={editing.status || 'Active'}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  {BUYER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Website</label>
                <input
                  type="text"
                  value={editing.website || ''}
                  onChange={(e) => setEditing({ ...editing, website: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Interested Products (comma-separated)
                </label>
                <input
                  type="text"
                  value={(editing.interestedProducts || []).join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      interestedProducts: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Alphonso Mango, Bhagwa Pomegranate, Red Onion"
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Account Notes</label>
              <textarea
                rows={2}
                value={editing.notes || ''}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Add Follow-Up Log Entry</label>
              <input
                type="text"
                value={newFollowUp}
                onChange={(e) => setNewFollowUp(e.target.value)}
                placeholder="e.g. Sent CIF Jebel Ali price list for April mango harvest"
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
              {(editing.followUpHistory || []).length > 0 && (
                <div className="mt-2 space-y-1 max-h-28 overflow-y-auto bg-[#F7F8F4] p-2.5 rounded-sm text-xs">
                  {(editing.followUpHistory || []).map((h, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="font-mono text-[#747B74] shrink-0">{h.date}</span>
                      <span>{h.note}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#153D2C]/10">
              {editing.website && (
                <a
                  href={editing.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mr-auto text-xs font-semibold text-[#0B4654] inline-flex items-center gap-1 hover:underline"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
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
                {saving ? 'Saving...' : 'Save Buyer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
