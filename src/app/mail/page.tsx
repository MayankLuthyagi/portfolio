"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X, Mail, CheckCircle, AlertCircle, Loader2, Eye } from 'lucide-react';
import SideMenu from '@/src/components/layout/SideMenu';

// ... (Keep your DEFAULT_THEME_HTML exactly the same) ...
const DEFAULT_THEME_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Software Development Quote – Stalwart Corp</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
  <style>
    /* RESET & BASE */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      /* Muted Gold Accent - Premium & Professional */
      --accent: #d4b264; 
      --bg-body: #0d0d0d;
      --bg-card: #111111;
      --border: #222;
    }

    body {
      background-color: var(--bg-body);
      font-family: 'DM Sans', sans-serif;
      color: #c9c9c9;
      padding: 40px 16px;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }

    .wrapper {
      max-width: 720px;
      margin: 0 auto;
      background-color: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    }

    /* HEADER */
    .header {
      background-color: #0d0d0d;
      border-bottom: 1px solid #1e1e1e;
      padding: 40px 50px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-logo {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .header-logo img {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #2a2a2a;
    }

    .header-name {
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      color: #f0f0f0;
      letter-spacing: 0.3px;
      line-height: 1.1;
      margin-bottom: 4px;
    }

    .header-tagline {
      font-size: 11px;
      color: #666;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      font-weight: 500;
    }

    .header-badge {
      font-size: 10px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #666;
      border: 1px solid #222;
      padding: 8px 14px;
      border-radius: 4px;
    }

    /* BODY */
    .body {
      padding: 50px 50px 40px;
    }

    .greeting {
      font-size: 15px;
      color: #999;
      margin-bottom: 8px;
    }

    .intro {
      font-size: 15px;
      color: #b0b0b0;
      line-height: 1.75;
      margin-bottom: 52px;
      border-left: 3px solid var(--accent); /* Accent Border */
      padding-left: 20px;
    }

    /* SECTION SHARED STYLES */
    .section {
      margin-bottom: 48px;
    }

    .section-label {
      font-size: 11px;
      letter-spacing: 2.2px;
      text-transform: uppercase;
      color: var(--accent); /* ACCENT APPLIED */
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 14px;
      font-weight: 600;
    }

    .section-label::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #1e1e1e;
    }

    /* CHECKLIST */
    .checklist {
      list-style: none;
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 32px;
      row-gap: 14px;
    }

    .checklist li {
      font-size: 14px;
      color: #999;
      padding-left: 20px;
      position: relative;
      line-height: 1.5;
    }

    .checklist li::before {
      content: '—';
      position: absolute;
      left: 0;
      color: var(--accent); /* ACCENT APPLIED */
      font-size: 12px;
      top: 1px;
      opacity: 0.7;
    }

    /* QUOTE TABLE */
    .quote-table {
      width: 100%;
      border-collapse: collapse;
    }

    .quote-table tr {
      border-bottom: 1px solid #1a1a1a;
    }

    .quote-table tr:last-child {
      border-bottom: none;
    }

    .quote-table td {
      padding: 16px 0;
      font-size: 14px;
      color: #999;
      vertical-align: middle;
    }

    .quote-table td:last-child {
      text-align: right;
      color: #dcdcdc;
      font-weight: 500;
      white-space: nowrap; 
      padding-left: 20px;
    }

    .quote-total {
      background: #161616;
      border: 1px solid #222;
      border-radius: 4px;
    }

    .quote-total td {
      padding: 18px 20px !important;
      font-size: 17px !important;
      color: var(--accent) !important; /* ACCENT APPLIED */
      font-weight: 600 !important;
      letter-spacing: 0.3px;
    }

    /* MILESTONES */
    .milestones {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .milestone {
      display: flex;
      align-items: flex-start;
      gap: 20px;
      padding: 18px 20px;
      background: #131313;
      border: 1px solid #1c1c1c;
      border-radius: 4px;
    }

    .milestone-pct {
      font-family: 'Playfair Display', serif;
      font-size: 24px;
      color: var(--accent); /* ACCENT APPLIED */
      width: 60px;
      flex-shrink: 0;
      line-height: 1;
      padding-top: 2px;
    }

    .milestone-info {
      flex: 1;
    }

    .milestone-label {
      font-size: 13.5px;
      color: #bbb;
      font-weight: 500;
      margin-bottom: 4px;
    }

    .milestone-amt {
      font-size: 12px;
      color: #555;
    }

    /* PROCESS */
    .process-text {
      font-size: 14.5px;
      color: #888;
      line-height: 1.9;
    }

    .process-text strong {
      color: #ccc;
      font-weight: 500;
    }

    /* SUPPORT CARDS */
    .support-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .support-card {
      background: #131313;
      border: 1px solid #1e1e1e;
      border-radius: 4px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .support-card-title {
      font-size: 10px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #555;
      margin-bottom: 12px;
      font-weight: 600;
    }

    .support-card-value {
      font-family: 'Playfair Display', serif;
      font-size: 22px;
      color: #e0e0e0;
      margin-bottom: 8px;
    }

    .support-card-desc {
      font-size: 13px;
      color: #666;
      line-height: 1.6;
    }

    /* MAINTENANCE */
    .maintenance-box {
      background: #131313;
      border: 1px solid #1e1e1e;
      border-radius: 4px;
      padding: 28px;
    }

    .maintenance-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid #1a1a1a;
    }

    .maintenance-price {
      font-family: 'Playfair Display', serif;
      font-size: 28px;
      color: #d0d0d0;
    }

    .maintenance-price span {
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      color: #555;
      margin-left: 4px;
    }

    .maintenance-tag {
      font-size: 10px;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      color: #555;
      border: 1px solid #2a2a2a;
      padding: 6px 12px;
      border-radius: 4px;
      background: #0a0a0a;
    }

    .maintenance-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .maintenance-list li {
      font-size: 13.5px;
      color: #888;
      padding-left: 24px;
      position: relative;
    }

    .maintenance-list li::before {
      content: '·';
      position: absolute;
      left: 6px;
      color: var(--accent); /* ACCENT APPLIED */
      font-size: 24px;
      line-height: 0;
      top: 9px;
    }

    /* QUERIES */
    .query-item {
      padding: 20px 0;
      border-bottom: 1px solid #191919;
      display: flex;
      gap: 20px;
    }

    .query-item:last-child {
      border-bottom: none;
    }

    .query-num {
      font-family: 'Playfair Display', serif;
      font-size: 18px;
      color: #333;
      min-width: 24px;
      margin-top: -2px;
    }

    .query-title {
      font-size: 14px;
      color: #d0d0d0;
      font-weight: 500;
      margin-bottom: 6px;
    }

    .query-desc {
      font-size: 13.5px;
      color: #777;
      line-height: 1.7;
    }

    /* FOOTER */
    .divider {
      height: 1px;
      background: #1a1a1a;
      margin: 0 50px;
    }

    .closing {
      padding: 40px 50px;
    }

    .closing-text {
      font-size: 14.5px;
      color: #777;
      line-height: 1.8;
      margin-bottom: 32px;
    }

    .sig-name {
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      color: #e0e0e0;
      margin-bottom: 6px;
    }

    .sig-links {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .sig-links a {
      font-size: 13px;
      color: #555;
      text-decoration: none;
      transition: color 0.2s;
    }
      
    .sig-links a:hover {
      color: var(--accent);
    }

    .footer-bar {
      background: #0a0a0a;
      border-top: 1px solid #1a1a1a;
      padding: 18px 50px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .footer-bar-text {
      font-size: 11px;
      color: #333;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    /* RESPONSIVE */
    @media (max-width: 600px) {
      .header { padding: 32px 24px; flex-direction: column; align-items: flex-start; gap: 20px; }
      .header-badge { align-self: flex-start; margin-top: 0; }
      .body { padding: 32px 24px; }
      .checklist { grid-template-columns: 1fr; }
      .support-grid { grid-template-columns: 1fr; }
      .closing { padding: 32px 24px; }
      .divider { margin: 0 24px; }
      .footer-bar { padding: 20px 24px; flex-direction: column; gap: 8px; align-items: flex-start; }
      .milestone { flex-direction: column; gap: 8px; }
      .quote-table td:last-child { width: auto; }
    }
  </style>
</head>
<body>
  <div class="wrapper">

    <div class="header">
      <div class="header-logo">
        <img src="https://www.mayankluthyagi.com/assets/mayank.webp" alt="Mayank Luthyagi" />
        <div>
          <div class="header-name">Mayank Luthyagi</div>
          <div class="header-tagline">Software Developer</div>
        </div>
      </div>
      <div class="header-badge">Project Proposal</div>
    </div>

    <div class="body">

      <div class="greeting">Dear Himanshu Sir,</div>
      <p class="intro">
        Thank you for sharing the detailed brief and the PDF. Please find below the complete quote, process, and clarifications against all your queries.
      </p>

      <div class="section">
        <div class="section-label">Requirements Checklist</div>
        <ul class="checklist">
          <li>Home Page</li>
          <li>About Us (Team, Mission, Vision)</li>
          <li>Portfolio of Services (5 Services)</li>
          <li>Blogs Section (Stories, Updates)</li>
          <li>Contact Us + Map Integration</li>
          <li>Footer (Links, T&amp;C, Disclaimer)</li>
          <li>WhatsApp Floating Button</li>
          <li>Query Submission Form (Email Alert)</li>
          <li>Affiliate / Referral Program Section</li>
          <li>Admin Panel for Management</li>
          <li>Basic SEO Setup</li>
          <li>Domain &amp; Business Email Setup</li>
        </ul>
      </div>

      <div class="section">
        <div class="section-label">Quote Breakdown</div>
        <table class="quote-table">
          <tr>
            <td>Website Frontend (All Pages and Development)</td>
            <td>Rs. 8,000</td>
          </tr>
          <tr>
            <td>Admin Panel and Blog Management</td>
            <td>Rs. 2,000</td>
          </tr>
          <tr>
            <td>SEO Setup, Domain and Hosting Config</td>
            <td>Rs. 2,000</td>
          </tr>
          <tr class="quote-total">
            <td style="padding-left:12px;">Total</td>
            <td style="padding-right:12px;">Rs. 12,000</td>
          </tr>
        </table>
      </div>

      <div class="section">
        <div class="section-label">Payment Milestones</div>
        <div class="milestones">
          <div class="milestone">
            <div class="milestone-pct">40%</div>
            <div class="milestone-info">
              <div class="milestone-label">Advance at Project Initiation</div>
              <div class="milestone-amt">Rs. 4,800</div>
            </div>
          </div>
          <div class="milestone">
            <div class="milestone-pct">30%</div>
            <div class="milestone-info">
              <div class="milestone-label">After Initial Development Build is Approved</div>
              <div class="milestone-amt">Rs. 3,600</div>
            </div>
          </div>
          <div class="milestone">
            <div class="milestone-pct">30%</div>
            <div class="milestone-info">
              <div class="milestone-label">Before Go-Live, after complete setup</div>
              <div class="milestone-amt">Rs. 3,600</div>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-label">Development Process</div>
        <p class="process-text">
          The website will be developed using <strong>Next.js</strong>, a modern and SEO-friendly framework. The website will be <strong>directly coded from scratch</strong>, ensuring clean, fast, and optimised code without relying on any page builders or templates. Deployment will be hosted on <strong>Vercel</strong>, which carries zero hosting or deployment cost for you. Your purchased domain will be integrated along with the business email on the domain. The Admin Panel will allow your team to post blogs and updates independently, without requiring any technical knowledge.
        </p>
      </div>

      <div class="section">
        <div class="section-label">Post Launch Support</div>
        <div class="support-grid">
          <div class="support-card">
            <div class="support-card-title">Free Support Period</div>
            <div class="support-card-value">15 Days</div>
            <div class="support-card-desc">Bug fixes, minor adjustments, and domain or email setup assistance after go-live.</div>
          </div>
          <div class="support-card">
            <div class="support-card-title">Deployment</div>
            <div class="support-card-value">Zero Cost</div>
            <div class="support-card-desc">Hosted on Vercel. No recurring hosting fees for the core website deployment.</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-label">Monthly Maintenance Plan (Optional)</div>
        <div class="maintenance-box">
          <div class="maintenance-header">
            <div>
              <div class="maintenance-price">Rs. 3,000 <span>/ month</span></div>
              <div style="font-size:12px;color:#555;margin-top:6px;">Minimum 3-Month Contract</div>
            </div>
            <div class="maintenance-tag">Optional</div>
          </div>
          <ul class="maintenance-list">
            <li>Minor website changes and bug fixes (addressed on weekends)</li>
            <li>SEO maintenance and performance monitoring</li>
            <li>Blog content assistance for SEO</li>
            <li>Social media link and content updates</li>
          </ul>
        </div>
      </div>

      <div class="section">
        <div class="section-label">Addressing Your Queries</div>
        <div class="query-item">
          <div class="query-num">1</div>
          <div>
            <div class="query-title">Copyright Images</div>
            <div class="query-desc">Only royalty-free and properly licensed images (sourced from platforms such as Unsplash or Pexels) will be used. Alternatively, any assets provided by you will be incorporated directly.</div>
          </div>
        </div>
        <div class="query-item">
          <div class="query-num">2</div>
          <div>
            <div class="query-title">Admin Panel</div>
            <div class="query-desc">Included in scope. Full credentials will be handed over to you post go-live for independent management of blogs and website content.</div>
          </div>
        </div>
        <div class="query-item">
          <div class="query-num">3</div>
          <div>
            <div class="query-title">Revisions</div>
            <div class="query-desc">Up to 3 rounds of revisions are included during the development phase.</div>
          </div>
        </div>
        <div class="query-item">
          <div class="query-num">4</div>
          <div>
            <div class="query-title">Post Launch Support</div>
            <div class="query-desc">15 days of complimentary support post go-live, with the option to continue via the Monthly Maintenance Plan outlined above.</div>
          </div>
        </div>
        <div class="query-item">
          <div class="query-num">5</div>
          <div>
            <div class="query-title">Foreseeable Challenges</div>
            <div class="query-desc">Timely availability of content (text, logos, team photographs, and service descriptions) is critical to keeping the project on schedule. An early submission of these assets would be greatly appreciated.</div>
          </div>
        </div>
      </div>

    </div><div class="divider"></div>

    <div class="closing">
      <p class="closing-text">
        Please feel free to revert with any questions or changes. Once confirmed, I will share the project agreement and we can initiate the work at the earliest.<br/><br/>
        Looking forward to a successful collaboration with Stalwart Corp.
      </p>
      <div class="sig-name">Mayank Luthyagi</div>
      <div class="sig-links">
        <a href="mailto:info@mayankluthyagi.com">info@mayankluthyagi.com</a>
        <a href="https://www.mayankluthyagi.com">www.mayankluthyagi.com</a>
      </div>
    </div>

    <div class="footer-bar">
      <span class="footer-bar-text">Mayank Luthyagi · Software Developer</span>
      <span class="footer-bar-text">Confidential · For Stalwart Corp Consultants</span>
    </div>

  </div>
</body>
</html>`;

export default function MailPage() {
  // State
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [html, setHtml] = useState(DEFAULT_THEME_HTML);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (indexToRemove: number) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const form = new FormData();
      form.append('to', to);
      if (cc) form.append('cc', cc);
      form.append('subject', subject);
      form.append('html', html);
      files.forEach((f) => form.append('attachments', f));

      const res = await fetch('/api/mail', {
        method: 'POST',
        body: form,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned non-JSON response: ${text.slice(0, 100)}...`);
      }

      if (!res.ok) {
        setStatus({ type: 'error', text: data?.error || 'Failed to send email.' });
      } else {
        setStatus({ type: 'success', text: 'Email sent successfully!' });
        setTo('');
        setCc('');
        setSubject('');
        setFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err: any) {
      console.error(err);
      setStatus({ type: 'error', text: err?.message || 'An unexpected error occurred.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    // UI THEME: BG-BLACK - Expanded container for side-by-side view
    <div className="min-h-screen relative bg-black py-12 px-4 sm:px-6 lg:px-8 font-sans text-white">
      <div className="absolute top-2 right-2 z-30">
        <SideMenu />
      </div>

      <div className="max-w-[1600px] mx-auto">
        
        {/* Header - Stays centered */}
        <div className="text-center mb-10">
          <div className="mx-auto h-12 w-12 bg-white text-black rounded-full flex items-center justify-center mb-4 border border-neutral-800">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Compose Message</h2>
          <p className="mt-2 text-sm text-neutral-400">Send HTML emails with attachments effortlessly.</p>
        </div>

        {/* GRID LAYOUT 
            lg:grid-cols-2 splits screen in half on large screens.
            gap-8 adds spacing between form and preview.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* ----- LEFT COLUMN: FORM ----- */}
          <div className="bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden border border-neutral-800">
            {/* Progress Bar */}
            {loading && (
              <div className="h-1 w-full bg-neutral-800">
                <div className="h-full bg-white animate-progress origin-left"></div>
              </div>
            )}

            <div className="p-8">
              {/* Status Message */}
              {status && (
                <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 border ${status.type === 'success'
                  ? 'bg-neutral-800 text-white border-neutral-600'
                  : 'bg-neutral-800 text-white border-white'
                  }`}>
                  {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                  <p className="text-sm font-medium">{status.text}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Recipients Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1">To</label>
                    <input
                      type="text"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      required
                      placeholder="email@example.com"
                      className="w-full px-4 py-2 bg-black border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:ring-1 focus:ring-white focus:border-white outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1">CC <span className="text-neutral-600 font-normal">(Optional)</span></label>
                    <input
                      type="text"
                      value={cc}
                      onChange={(e) => setCc(e.target.value)}
                      placeholder="manager@example.com"
                      className="w-full px-4 py-2 bg-black border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:ring-1 focus:ring-white focus:border-white outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    placeholder="What is this email about?"
                    className="w-full px-4 py-2 bg-black border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:ring-1 focus:ring-white focus:border-white outline-none transition-all font-medium"
                  />
                </div>

                {/* Body - Text Area */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1 flex justify-between">
                    <span>Message Content (HTML)</span>
                    <span className="lg:hidden text-xs text-neutral-500">Preview below on mobile</span>
                  </label>
                  <textarea
                    value={html}
                    onChange={(e) => setHtml(e.target.value)}
                    rows={12}
                    placeholder="<p>Write your message here...</p>"
                    className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-lg text-white placeholder-neutral-600 focus:ring-1 focus:ring-white focus:border-white outline-none transition-all font-mono text-sm"
                  />
                </div>

                {/* Attachments */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Attachments</label>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 text-sm font-medium rounded-lg transition-colors"
                    >
                      <Paperclip size={16} />
                      Attach Files
                    </button>
                    <span className="text-xs text-neutral-500">
                      {files.length === 0 ? 'No files selected' : `${files.length} file(s) selected`}
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {/* File List Preview */}
                  {files.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-2">
                      {files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-black border border-neutral-800 rounded-md">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="bg-neutral-900 p-1 rounded border border-neutral-800">
                              <Paperclip size={14} className="text-neutral-400" />
                            </div>
                            <span className="text-sm text-neutral-300 truncate max-w-[200px] sm:max-w-xs">{file.name}</span>
                            <span className="text-xs text-neutral-500">({(file.size / 1024).toFixed(1)} KB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="p-1 hover:bg-white hover:text-black text-neutral-500 rounded-full transition-colors"
                            title="Remove attachment"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit */}
                <div className="pt-4 border-t border-neutral-800 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className={`
                      flex items-center gap-2 px-6 py-2.5 rounded-lg text-black font-bold shadow-lg transition-all
                      ${loading
                        ? 'bg-neutral-500 cursor-not-allowed text-neutral-300'
                        : 'bg-white hover:bg-neutral-200 active:transform active:scale-95'}
                    `}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Email
                        <Send size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* ----- RIGHT COLUMN: PREVIEW ----- */}
          <div className="sticky top-6 lg:h-[calc(100vh-80px)]"> 
            <div className="bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden border border-neutral-800 h-full flex flex-col">
              
              {/* Preview Header */}
              <div className="bg-black border-b border-neutral-800 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="text-neutral-400" size={18} />
                  <h3 className="text-white font-medium">Live Preview</h3>
                </div>
                <div className="text-xs text-neutral-500 uppercase tracking-widest">
                  Rendered View
                </div>
              </div>

              {/* Iframe for Content Isolation */}
              <div className="flex-1 bg-white relative">
                 {/* srcDoc allows us to render the raw HTML string directly.
                    We use w-full h-full to fill the container.
                 */}
                <iframe
                  srcDoc={html}
                  title="Email Preview"
                  className="w-full h-full absolute inset-0 border-none"
                  sandbox="allow-same-origin" 
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}