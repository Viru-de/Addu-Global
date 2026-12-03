import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar } from 'lucide-react';
import { BlogPost } from '../types/index.ts';
import { applySeoMeta } from '../lib/seo.ts';

interface BlogListPageProps {
  blogs: BlogPost[];
  onNavigate: (path: string) => void;
}

export const BlogListPage: React.FC<BlogListPageProps> = ({ blogs, onNavigate }) => {
  const [selectedCat, setSelectedCat] = useState('All');
  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category)))];
  const filtered =
    selectedCat === 'All' ? blogs : blogs.filter((b) => b.category === selectedCat);

  useEffect(() => {
    applySeoMeta({
      title: 'Insights & Trade Articles | ADDU GLOBAL Fresh Produce Export',
      description:
        'Explore ADDU GLOBAL insights on Indian Alphonso and Kesar mango exports to Dubai, export packaging standards, and fresh produce trade markets.',
      canonicalPath: '/blog',
    });
  }, []);

  return (
    <section className="py-12 lg:py-20 bg-[#0B4654] px-3 sm:px-5">
      <div className="max-w-[1320px] mx-auto bg-[#F0FDFE] rounded-[30px] px-6 sm:px-10 lg:px-14 py-12 lg:py-16">
        <div className="max-w-3xl mb-10">
          <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
            BLOG &amp; TRADE INSIGHTS
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold text-[#0C2318] tracking-tight leading-[1.15] text-balance">
            Read Our Latest Insights from the Fresh Produce Industry
          </h1>
          <p className="mt-3 text-base text-[#4D6459] leading-relaxed">
            Practical guides covering Indian fruit &amp; vegetable export markets, carton &amp; mesh packaging standards, and international trade coordination.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-5 py-2 text-xs sm:text-sm font-medium rounded-[30px] border transition-colors cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#FF6D45] text-white border-[#FF6D45]'
                  : 'bg-white text-[#0C2318] border-[#0C2318]/12 hover:border-[#FF6D45] hover:text-[#FF6D45]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="group bg-white rounded-[18px] p-4 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div>
                <div
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="aspect-[16/11] w-full overflow-hidden rounded-[12px] cursor-pointer bg-[#F0FDFE]"
                >
                  <img
                    src={post.coverImage}
                    alt={post.imageAlt || post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <div className="pt-4 px-1">
                  <span className="inline-block px-4 py-1 rounded-[40px] bg-[#FF6D45] text-white text-xs font-medium">
                    {post.category}
                  </span>
                  <h2
                    onClick={() => onNavigate(`/blog/${post.slug}`)}
                    className="text-xl font-semibold text-[#0C2318] mt-3 leading-snug cursor-pointer group-hover:text-[#FF6D45] transition-colors"
                  >
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#4D6459] leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-1 pt-4 mt-4 border-t border-[#0C2318]/10 flex items-center justify-between text-xs">
                <span className="text-[#4D6459] inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#FF6D45]" />
                  <span>{post.readTime}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="font-semibold text-[#0C2318] hover:text-[#FF6D45] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

interface BlogDetailPageProps {
  slug: string;
  allBlogs: BlogPost[];
  onNavigate: (path: string) => void;
  onRequestQuote: () => void;
}

export const BlogDetailPage: React.FC<BlogDetailPageProps> = ({
  slug,
  allBlogs,
  onNavigate,
  onRequestQuote,
}) => {
  const [post, setPost] = useState<BlogPost | null>(
    () => allBlogs.find((b) => b.slug === slug) || null
  );
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(!post);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/public/blogs/${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.blog) {
            setPost(data.blog);
            setRelated(data.related || []);
          }
        } else {
          const local = allBlogs.find((b) => b.slug === slug) || null;
          if (active) setPost(local);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug, allBlogs]);

  useEffect(() => {
    if (!post) return;
    applySeoMeta({
      title: post.seoTitle || `${post.title} | ADDU GLOBAL Insights`,
      description: post.seoDescription || post.excerpt,
      keywords: post.seoKeywords || undefined,
      ogImage: post.coverImage.startsWith('/') ? post.coverImage : undefined,
      canonicalPath: `/blog/${post.slug}`,
      schemaJsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        author: { '@type': 'Organization', name: 'ADDU GLOBAL' },
        datePublished: post.createdAt,
      },
    });
  }, [post]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-20">
        <div className="h-96 bg-[#15505E] rounded-[24px] animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center text-white">
        <h1 className="text-3xl font-semibold">Article Not Found</h1>
        <button
          type="button"
          onClick={() => onNavigate('/blog')}
          className="dtbtn mt-6 px-6 py-3 text-sm font-medium gap-2"
        >
          <span>Back to Insights</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <article className="py-12 lg:py-20 bg-[#0B4654]">
      <div className="max-w-4xl mx-auto px-5">
        <button
          type="button"
          onClick={() => onNavigate('/blog')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF6D45] hover:underline mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Articles</span>
        </button>

        <div className="bg-[#F0FDFE] rounded-[30px] overflow-hidden shadow-xl">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#15505E]">
            <img
              src={post.coverImage}
              alt={post.imageAlt || post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 lg:p-12 space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <span className="px-4 py-1 rounded-[30px] bg-[#FF6D45] text-white">
                {post.category}
              </span>
              <span className="text-[#4D6459]">{post.readTime}</span>
              <span aria-hidden="true" className="text-[#4D6459]">·</span>
              <span className="text-[#4D6459]">{post.authorName}</span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-semibold text-[#0B4654] tracking-tight text-balance">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-[#0C2318] font-medium leading-relaxed border-b border-[#0C2318]/10 pb-6">
              {post.excerpt}
            </p>

            <div className="space-y-4 text-sm sm:text-base text-[#4D6459] leading-relaxed whitespace-pre-line">
              {post.content}
            </div>

            <div className="mt-8 p-7 bg-[#15505E] text-white rounded-[20px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6D45]">
                  ADDU GLOBAL · FRESHNESS BEYOND BORDERS.
                </p>
                <p className="text-lg font-semibold mt-1">
                  Looking to source Indian fruits or vegetables for your market?
                </p>
              </div>
              <button
                type="button"
                onClick={onRequestQuote}
                className="dtbtn px-6 py-3.5 text-sm font-medium gap-3 whitespace-nowrap cursor-pointer"
              >
                <span>Request Export Quotation</span>
                <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-semibold text-white mb-6">
              More Fresh Produce Insights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate(`/blog/${item.slug}`)}
                  className="bg-white rounded-[18px] p-3.5 cursor-pointer hover:shadow-xl transition-all group"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[12px]">
                    <img
                      src={item.coverImage}
                      alt={item.imageAlt || item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="pt-3 px-1">
                    <span className="inline-block px-3 py-0.5 rounded-[20px] bg-[#FF6D45] text-white text-[11px] font-medium">
                      {item.category}
                    </span>
                    <h3 className="text-base font-semibold text-[#0C2318] group-hover:text-[#FF6D45] transition-colors mt-2">
                      {item.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
