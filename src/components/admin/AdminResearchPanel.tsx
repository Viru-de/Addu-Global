import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  FilePlus2,
  Globe,
  Search,
} from 'lucide-react';
import { ResearchLog } from '../../types/index.ts';

interface AdminResearchPanelProps {
  researchLogs: ResearchLog[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onJumpToProducts: () => void;
  onJumpToBlogs: () => void;
}

const EXAMPLE_PROMPTS = [
  'Find the latest export information about Indian Alphonso mangoes for Dubai, including varieties, seasonal availability, packaging standards, buyer requirements, export documentation and market trends.',
  'Research Indian pomegranate export opportunities in UAE.',
  'Find popular Indian vegetables imported by Dubai wholesalers.',
  'Research suitable packaging options for exporting Indian onions.',
  'Generate an SEO-friendly product description for Indian green grapes.',
];

export const AdminResearchPanel: React.FC<AdminResearchPanelProps> = ({
  researchLogs,
  authFetch,
  onRefresh,
  onJumpToProducts,
  onJumpToBlogs,
}) => {
  const [prompt, setPrompt] = useState(EXAMPLE_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [convertingProductId, setConvertingProductId] = useState<number | null>(null);
  const [convertingBlogId, setConvertingBlogId] = useState<number | null>(null);
  const [activeLog, setActiveLog] = useState<ResearchLog | null>(
    researchLogs[0] || null
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; target: 'products' | 'blogs' } | null>(
    null
  );

  const handleRunResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch('/api/admin/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Research request failed');
      setActiveLog(data.research);
      await onRefresh();
    } catch (err: any) {
      setError(err.message || 'Unable to run research');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertDraftProduct = async (id: number) => {
    setConvertingProductId(id);
    setNotice(null);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/research/${id}/convert`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create draft product');
      setNotice({
        text: `Draft product "${data.product?.name}" created as Unpublished. Review & approve it in Products before publishing.`,
        target: 'products',
      });
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setConvertingProductId(null);
    }
  };

  const handleConvertDraftBlog = async (id: number) => {
    setConvertingBlogId(id);
    setNotice(null);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/research/${id}/convert-blog`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create draft blog');
      setNotice({
        text: `Draft blog article "${data.blog?.title}" created as Unpublished. Review & approve it in Blogs before publishing.`,
        target: 'blogs',
      });
      await onRefresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setConvertingBlogId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#153D2C]">
          Google AI Export Research Assistant
        </h2>
        <p className="text-sm text-[#747B74]">
          Powered by live Google Search grounding and Gemini synthesis. Grounded web findings and AI-drafted suggestions are separated—draft products and blog posts always require admin review before publishing.
        </p>
      </div>

      {/* Prompt Runner */}
      <form
        onSubmit={handleRunResearch}
        className="bg-white border border-[#153D2C]/12 rounded-sm p-5 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-[#153D2C] mb-2">
            Export Market, Packaging &amp; Content Research Prompt
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about Indian produce varieties, Dubai import requirements, packaging standards, or SEO article outlines..."
            className="w-full p-3 text-sm border border-[#153D2C]/20 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#34764A]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPrompt(ex)}
              className="text-xs px-2.5 py-1.5 bg-[#F7F8F4] hover:bg-[#153D2C]/10 text-[#153D2C] rounded-sm border border-[#153D2C]/10 text-left max-w-xs truncate"
              title={ex}
            >
              {ex}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#747B74] flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#34764A]" />
            <span>Uses real Google Search grounding + saves to research history</span>
          </span>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A] disabled:opacity-60 inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Researching Live Web...' : 'Run Export Research'}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-4 bg-[#34764A]/10 border border-[#34764A]/30 text-[#153D2C] text-sm rounded-sm flex items-center justify-between gap-4">
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={notice.target === 'blogs' ? onJumpToBlogs : onJumpToProducts}
            className="px-3 py-1.5 bg-[#153D2C] text-white text-xs font-semibold rounded-sm whitespace-nowrap"
          >
            {notice.target === 'blogs' ? 'Review Draft in Blogs' : 'Review Draft in Products'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Research History */}
        <div className="lg:col-span-4 bg-white border border-[#153D2C]/12 rounded-sm p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#747B74] px-2 pb-2 border-b border-[#153D2C]/10">
            Saved Research History ({researchLogs.length})
          </h3>
          {researchLogs.length === 0 ? (
            <p className="text-xs text-[#747B74] p-3">
              Run your first research prompt above to build your verified knowledge base.
            </p>
          ) : (
            <div className="space-y-1 max-h-[520px] overflow-y-auto">
              {researchLogs.map((log) => (
                <button
                  key={log.id}
                  type="button"
                  onClick={() => setActiveLog(log)}
                  className={`w-full text-left p-3 rounded-sm text-xs transition-colors ${
                    activeLog?.id === log.id
                      ? 'bg-[#153D2C] text-white'
                      : 'hover:bg-[#F7F8F4] text-[#242A25]'
                  }`}
                >
                  <p className="font-semibold line-clamp-2">{log.prompt}</p>
                  <p
                    className={`mt-1 text-[11px] ${
                      activeLog?.id === log.id ? 'text-white/75' : 'text-[#747B74]'
                    }`}
                  >
                    {log.sources?.length || 0} web sources ·{' '}
                    {log.convertedBlogId
                      ? 'Blog Draft Created'
                      : log.convertedProductId
                      ? 'Product Draft Created'
                      : 'Saved'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active Research Output */}
        <div className="lg:col-span-8 bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-6">
          {!activeLog ? (
            <div className="py-16 text-center text-sm text-[#747B74]">
              Select a saved research record or run a new search query to inspect findings.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#153D2C]/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#34764A]">
                    Executive Research Summary
                  </p>
                  <h3 className="text-lg font-bold text-[#153D2C] mt-1">
                    {activeLog.extractedProduct?.name || 'Export Research Brief'}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={convertingProductId === activeLog.id}
                    onClick={() => handleConvertDraftProduct(activeLog.id)}
                    className="px-3.5 py-2 bg-[#D8A64A] text-[#153D2C] text-xs font-bold rounded-sm hover:bg-[#e5b55d] inline-flex items-center gap-1.5"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    <span>
                      {convertingProductId === activeLog.id
                        ? 'Creating Product...'
                        : 'Convert to Draft Product'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={convertingBlogId === activeLog.id}
                    onClick={() => handleConvertDraftBlog(activeLog.id)}
                    className="px-3.5 py-2 bg-[#153D2C] text-white text-xs font-bold rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {convertingBlogId === activeLog.id
                        ? 'Creating Blog...'
                        : 'Convert to Draft Blog'}
                    </span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#242A25] leading-relaxed">
                {activeLog.summary}
              </p>

              {/* Verified Grounded Facts vs AI Suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#F7F8F4] p-4 rounded-sm border border-[#153D2C]/10">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#153D2C] mb-2">
                    Verified Search Findings
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#242A25]/85 list-disc pl-4">
                    {(activeLog.verifiedFacts || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50/70 p-4 rounded-sm border border-amber-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>AI Suggestions (Verify Before Publishing)</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-amber-950/85 list-disc pl-4">
                    {(activeLog.aiSuggestions || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Extracted SEO Metadata */}
              <div className="border-t border-[#153D2C]/10 pt-4 space-y-2 text-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#747B74]">
                  Suggested SEO Title, Meta &amp; Keywords
                </h4>
                <p>
                  <span className="font-semibold text-[#153D2C]">SEO Title: </span>
                  {activeLog.seoTitle}
                </p>
                <p>
                  <span className="font-semibold text-[#153D2C]">Meta Description: </span>
                  {activeLog.seoDescription}
                </p>
                <p>
                  <span className="font-semibold text-[#153D2C]">Keywords: </span>
                  {(activeLog.keywords || []).join(', ')}
                </p>
              </div>

              {/* Grounded Source URLs */}
              <div className="border-t border-[#153D2C]/10 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#747B74] mb-2">
                  Grounded Web Sources &amp; References
                </h4>
                {activeLog.sources && activeLog.sources.length > 0 ? (
                  <ul className="space-y-1.5">
                    {activeLog.sources.map((src, i) => (
                      <li key={i}>
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#34764A] hover:underline inline-flex items-center gap-1"
                        >
                          <span>{src.title}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#747B74]">
                    No external citations returned for this query.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
