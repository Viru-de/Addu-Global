import React, { useMemo, useState } from 'react';
import { Mail, Plus, Trash2, X } from 'lucide-react';
import { ContactLead } from '../../types/index.ts';

interface AdminLeadsPanelProps {
  leads: ContactLead[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];

export const AdminLeadsPanel: React.FC<AdminLeadsPanelProps> = ({
  leads,
  authFetch,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<ContactLead | null>(null);
  const [creating, setCreating] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: 'Dubai, UAE',
    message: '',
    leadSource: 'direct_outreach',
  });
  const [notes, setNotes] = useState('');
  const [followUpStatus, setFollowUpStatus] = useState('New');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.followUpStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        (l.company || '').toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.country || '').toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead),
      });
      if (res.ok) {
        setCreating(false);
        setNewLead({
          name: '',
          company: '',
          email: '',
          phone: '',
          country: 'Dubai, UAE',
          message: '',
          leadSource: 'direct_outreach',
        });
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await authFetch(`/api/leads/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followUpStatus, internalNotes: notes }),
      });
      if (res.ok) {
        setSelected(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await authFetch(`/api/leads/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Contact Leads ({leads.length})
          </h2>
          <p className="text-sm text-[#747B74]">
            Manage incoming contact submissions and direct trade outreach follow-ups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Lead</span>
        </button>
      </div>

      <div className="bg-white border border-[#153D2C]/12 rounded-sm p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1 bg-[#F7F8F4] p-1 rounded-sm">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm ${
              statusFilter === 'all' ? 'bg-[#153D2C] text-white' : 'text-[#747B74]'
            }`}
          >
            All ({leads.length})
          </button>
          {LEAD_STATUSES.map((st) => (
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
          placeholder="Search name, company, email..."
          className="md:w-72 px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
        />
      </div>

      <div className="bg-white border border-[#153D2C]/12 rounded-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#747B74]">
            No contact leads recorded yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F8F4] text-left text-xs font-semibold text-[#747B74]">
              <tr>
                <th className="px-4 py-3">Name &amp; Company</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Country / Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#153D2C]/10">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[#F7F8F4]/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#153D2C]">{l.name}</p>
                    <p className="text-xs text-[#747B74]">{l.company || 'Direct Lead'}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p>{l.email}</p>
                    {l.phone && <p className="text-[#747B74] tabular-nums">{l.phone}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p>{l.country || '—'}</p>
                    <p className="text-[#747B74]">{l.leadSource}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{l.followUpStatus}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <a
                      href={`mailto:${l.email}`}
                      className="text-xs font-semibold text-[#0B4654] hover:underline inline-flex items-center"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(l);
                        setNotes(l.internalNotes || '');
                        setFollowUpStatus(l.followUpStatus);
                      }}
                      className="text-xs font-semibold text-[#153D2C] hover:underline"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(l.id)}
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

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdate}
            className="bg-white rounded-sm max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-lg font-bold text-[#153D2C]">
                {selected.name} {selected.company ? `— ${selected.company}` : ''}
              </h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm bg-[#F7F8F4] p-3 rounded-sm">{selected.message}</p>
            <div>
              <label className="block text-xs font-semibold mb-1">Follow-Up Status</label>
              <select
                value={followUpStatus}
                onChange={(e) => setFollowUpStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Internal Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm"
              >
                {saving ? 'Saving...' : 'Save Lead'}
              </button>
            </div>
          </form>
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-sm max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-lg font-bold text-[#153D2C]">Add Contact Lead</h3>
              <button type="button" onClick={() => setCreating(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Contact Name *"
                value={newLead.name}
                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                className="px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
              <input
                type="text"
                placeholder="Company"
                value={newLead.company}
                onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                className="px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
              <input
                type="email"
                required
                placeholder="Email *"
                value={newLead.email}
                onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                className="px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
              <input
                type="text"
                placeholder="Phone / WhatsApp"
                value={newLead.phone}
                onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                className="px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Lead notes or enquiry message *"
              value={newLead.message}
              onChange={(e) => setNewLead({ ...newLead, message: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm"
              >
                {saving ? 'Saving...' : 'Create Lead'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
