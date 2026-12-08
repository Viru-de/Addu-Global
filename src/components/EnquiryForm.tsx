import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { Product } from '../types/index.ts';
import {
  buildCompanyMailto,
  buildWhatsAppUrl,
  COMPANY_CONFIG,
} from '../config/company.ts';
import { WhatsAppIcon } from './WhatsAppButton.tsx';

interface EnquiryFormProps {
  products: Product[];
  defaultProduct?: Product | null;
  defaultCountry?: string;
  source?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  compact?: boolean;
}

const TARGET_COUNTRIES = [
  'Dubai, UAE',
  'Saudi Arabia',
  'Qatar',
  'Oman',
  'Kuwait',
  'Bahrain',
  'Singapore',
  'Malaysia',
  'Europe & Worldwide',
  'Other International Market',
];

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  products,
  defaultProduct,
  defaultCountry = 'Dubai, UAE',
  source = 'website',
  whatsappNumber = COMPANY_CONFIG.whatsappNumber,
  whatsappMessage = COMPANY_CONFIG.whatsappDefaultMessage,
  compact = false,
}) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [waNumber, setWaNumber] = useState('');
  const [country, setCountry] = useState(defaultCountry);
  const [productName, setProductName] = useState(
    defaultProduct?.name || products[0]?.name || 'Alphonso Mango'
  );
  const [requiredQuantity, setRequiredQuantity] = useState('');
  const [packagingPreference, setPackagingPreference] = useState(
    defaultProduct?.packagingOptions?.[0] || 'Standard Export Carton'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultCountry) setCountry(defaultCountry);
  }, [defaultCountry]);

  useEffect(() => {
    if (defaultProduct) {
      setProductName(defaultProduct.name);
      if (defaultProduct.packagingOptions?.[0]) {
        setPackagingPreference(defaultProduct.packagingOptions[0]);
      }
    }
  }, [defaultProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const matchedProd = products.find((p) => p.name === productName);
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          companyName,
          email,
          whatsappNumber: waNumber,
          country,
          productId: matchedProd?.id ?? null,
          productName,
          requiredQuantity,
          packagingPreference,
          message,
          source,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit enquiry.');
      }
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Unable to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waText =
      `Hello Addu Global Export Desk,\nName: ${fullName}\nCompany: ${companyName || 'Direct Buyer'}\nCountry: ${country}\nProduct: ${productName}\nQuantity: ${requiredQuantity}\nPackaging: ${packagingPreference}`;

    return (
      <div className="bg-white border border-[#0C2318]/12 rounded-[20px] p-8 text-center">
        <CheckCircle2 className="w-11 h-11 text-[#FF6D45] mx-auto mb-3" />
        <h3 className="text-2xl font-semibold text-[#0B4654]">
          Export Enquiry Received
        </h3>
        <p className="text-sm text-[#4D6459] mt-2 max-w-md mx-auto leading-relaxed">
          Thank you, {fullName}. Our export coordination desk has saved your
          requirement for <span className="font-semibold text-[#0B4654]">{productName}</span> and will respond via email and WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(whatsappNumber, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-[45px] bg-[#25D366] hover:bg-[#1EBE57] text-white text-sm font-semibold inline-flex items-center gap-2.5 transition-colors shadow-sm"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>Continue on WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href={buildCompanyMailto(`Export Enquiry – ${productName}`)}
            className="px-5 py-3 rounded-[45px] border border-[#0B4654]/25 text-[#0B4654] text-sm font-medium hover:border-[#FF6D45] hover:text-[#FF6D45] transition-colors inline-flex items-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#FF6D45]" />
            <span>{COMPANY_CONFIG.officialEmail}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
              setRequiredQuantity('');
            }}
            className="px-6 py-3 rounded-[45px] border border-[#0B4654]/25 text-[#0B4654] text-sm font-medium hover:bg-[#F0FDFE] transition-colors"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full h-[50px] px-5 bg-white border border-[#0C2318]/15 rounded-[50px] text-sm text-[#0C2318] placeholder:text-[#6E8287] focus:outline-none focus:border-[#FF6D45] transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-sm rounded-[16px]">
          {error}
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Tariq Al Mansoor"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Company Name *
          </label>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. Al Aweer Fresh Trading LLC"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="procurement@company.com"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={waNumber}
            onChange={(e) => setWaNumber(e.target.value)}
            placeholder="+971 50 000 0000"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Destination Country *
          </label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={inputCls}
          >
            {TARGET_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Select Produce *
          </label>
          <select
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className={inputCls}
          >
            {products.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Mixed Fruits & Vegetables Container">
              Mixed Fruits &amp; Vegetables Container
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Required Quantity *
          </label>
          <input
            type="text"
            required
            value={requiredQuantity}
            onChange={(e) => setRequiredQuantity(e.target.value)}
            placeholder="e.g. 1 × 40ft Reefer or 2,000 kg"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
            Packaging Preference
          </label>
          <input
            type="text"
            value={packagingPreference}
            onChange={(e) => setPackagingPreference(e.target.value)}
            placeholder="e.g. 5 kg carton / 20 kg mesh bag"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0B4654] mb-1.5 pl-2">
          Additional Requirements
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share preferred grade, count per carton, destination port/airport, or delivery frequency."
          className="w-full p-5 bg-white border border-[#0C2318]/15 rounded-[24px] text-sm text-[#0C2318] placeholder:text-[#6E8287] focus:outline-none focus:border-[#FF6D45] transition-colors"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="dtbtn flex-1 py-4 px-7 text-base font-medium gap-3 disabled:opacity-60 cursor-pointer justify-center"
        >
          <span>{submitting ? 'Sending Enquiry...' : 'Submit Consultation Request'}</span>
          <span className="w-px h-4 bg-white/60" aria-hidden="true" />
          <ArrowRight className="w-4 h-4" />
        </button>

        <a
          href={buildWhatsAppUrl(
            whatsappNumber,
            defaultProduct
              ? `Hello Addu Global, I am interested in exporting ${defaultProduct.name}. Please share more details.`
              : whatsappMessage
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="py-4 px-6 rounded-[45px] bg-[#25D366] hover:bg-[#1EBE57] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm whitespace-nowrap"
        >
          <WhatsAppIcon className="w-5 h-5 shrink-0" />
          <span>Chat on WhatsApp</span>
        </a>
      </div>
    </form>
  );
};
