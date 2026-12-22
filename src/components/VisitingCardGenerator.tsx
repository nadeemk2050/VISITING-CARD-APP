import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  FileImage,
  FileText,
  Contact,
  Code2,
  User,
  Palette,
  Box,
  X,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import QRCode from 'qrcode';
import VisitingCardPreview, {
  type CardDetails,
  type CardStyle,
} from './VisitingCardPreview';
import {
  SOLID_COLORS,
  GRADIENT_PRESETS,
  FONT_OPTIONS,
  TEMPLATE_PRESETS,
  PATTERN_OPTIONS,
  CARD_3D_EFFECTS,
  TEXT_3D_EFFECTS,
  isDarkColor,
} from '../data/cardPresets';

type TabId = 'details' | 'background' | 'effects';

const DEFAULT_DETAILS: CardDetails = {
  name: 'Jonathan Vane',
  title: 'Senior Architect',
  company: 'Studio Helix',
  phone: '+1 (555) 012-3456',
  whatsapp: '+1 (555) 012-3456',
  email: 'j.vane@studiohelix.com',
  website: 'www.studiohelix.com',
  address: '456 Design Plaza, New York, NY',
};

const DEFAULT_STYLE: CardStyle = {
  templateId: 'sonoma',
  bgType: 'gradient',
  backgroundColor: '#0f172a',
  gradientCss: GRADIENT_PRESETS[0].css,
  gradColor1: '#0f172a',
  gradColor2: '#2563eb',
  gradAngle: 135,
  textColor: '#FFFFFF',
  accentColor: '#7DD3FC',
  fontFamily: FONT_OPTIONS[0].value,
  orientation: 'landscape',
  dividerStyle: 'gradient',
  pattern: 'none',
  borderRadius: 16,
  showQR: true,
  showIcons: true,
  cardEffect: 'glass',
  interactiveTilt: true,
  textEffect: 'soft',
  textDepth: 3,
  apply3DToCompany: false,
  borderStyle: 'border border-white/25',
};

export default function VisitingCardGenerator() {
  const [activeTab, setActiveTab] = useState<TabId>('background');
  const [details, setDetails] = useState<CardDetails>(DEFAULT_DETAILS);
  const [style, setStyle] = useState<CardStyle>(DEFAULT_STYLE);
  const [logo, setLogo] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const generateQRCode = async () => {
      const vCard = `BEGIN:VCARD
VERSION:3.0
FN:${details.name}
ORG:${details.company}
TITLE:${details.title}
TEL;TYPE=WORK,VOICE:${details.phone}
TEL;TYPE=CELL:${details.whatsapp}
EMAIL;TYPE=PREF,INTERNET:${details.email}
URL:${details.website}
ADR;TYPE=WORK:;;${details.address}
END:VCARD`;
      try {
        const url = await QRCode.toDataURL(vCard, {
          margin: 1,
          width: 240,
          color: { dark: '#0f172a', light: '#ffffff' },
        });
        setQrCode(url);
      } catch (err) {
        console.error(err);
      }
    };
    generateQRCode();
  }, [details]);

  const slugName = () =>
    (details.name || 'visiting-card').trim().toLowerCase().replace(/\s+/g, '-');

  const captureCardCanvas = async () => {
    if (!cardRef.current) return null;
    setIsExporting(true);
    // Allow React to flush un-tilted flat state before capture
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      const html2canvas = (await import('html2canvas')).default;
      return await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 3,
        useCORS: true,
        logging: false,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    const canvas = await captureCardCanvas();
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `visiting-card-${slugName()}.png`;
    link.click();
  };

  const handleDownloadPDF = async () => {
    const canvas = await captureCardCanvas();
    if (!canvas) return;
    const { jsPDF } = await import('jspdf');
    const isPortrait = style.orientation === 'portrait';
    // Standard business card size in mm: 88.9 x 50.8 (3.5 x 2 in)
    const cardW = isPortrait ? 50.8 : 88.9;
    const cardH = isPortrait ? 88.9 : 50.8;
    const pdf = new jsPDF({
      orientation: isPortrait ? 'portrait' : 'landscape',
      unit: 'mm',
      format: 'a4',
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    // Scale up 1.8x centered on page for crisp preview printing
    const drawW = cardW * 1.6;
    const drawH = cardH * 1.6;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, drawW, drawH);
    pdf.save(`visiting-card-${slugName()}.pdf`);
  };

  const handleDownloadVCF = () => {
    const vCard = `BEGIN:VCARD
VERSION:3.0
FN:${details.name}
ORG:${details.company}
TITLE:${details.title}
TEL;TYPE=WORK,VOICE:${details.phone}
TEL;TYPE=CELL:${details.whatsapp}
EMAIL;TYPE=PREF,INTERNET:${details.email}
URL:${details.website}
ADR;TYPE=WORK:;;${details.address}
END:VCARD`;
    const blob = new Blob([vCard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugName()}.vcf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadHTML = () => {
    const cardHtml = cardRef.current?.outerHTML ?? '';
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${details.name} — Visiting Card</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600;700;800&family=Poppins:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center bg-slate-100 p-6">
  ${cardHtml}
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugName()}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  const applyTemplate = (id: string) => {
    const preset = TEMPLATE_PRESETS.find((t) => t.id === id);
    if (!preset) return;
    setStyle((prev) => ({
      ...prev,
      templateId: preset.id,
      bgType: preset.bgType,
      backgroundColor: preset.backgroundColor,
      gradientCss: preset.gradientCss,
      textColor: preset.textColor,
      accentColor: preset.accentColor,
      dividerStyle: preset.dividerStyle,
      cardEffect: preset.cardEffect,
      pattern: preset.pattern,
      borderStyle: preset.borderStyle,
    }));
  };

  const applySolidColor = (hex: string, text?: string, accent?: string) => {
    const dark = isDarkColor(hex);
    setStyle((prev) => ({
      ...prev,
      bgType: 'solid',
      backgroundColor: hex,
      textColor: text ?? (dark ? '#F8FAFC' : '#111827'),
      accentColor: accent ?? (dark ? '#60A5FA' : '#2563EB'),
      borderStyle: dark ? 'border border-white/15' : 'border border-gray-200',
    }));
  };

  const applyGradient = (css: string, text: string, accent: string) => {
    const dark = isDarkColor(text) === false; // light text means dark gradient
    setStyle((prev) => ({
      ...prev,
      bgType: 'gradient',
      gradientCss: css,
      textColor: text,
      accentColor: accent,
      borderStyle: dark ? 'border border-white/20' : 'border border-gray-200',
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 shadow-sm">
              <div className="h-4 w-4 rotate-45 border-2 border-white" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight uppercase leading-none">
                Visto Studio
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">
                3D Visiting Card Designer
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setDetails(DEFAULT_DETAILS);
              setStyle(DEFAULT_STYLE);
              setLogo(null);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Editor Panel */}
          <div className="lg:col-span-5 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/70 p-1.5 gap-1">
              {(
                [
                  { id: 'details', label: 'Details', icon: User },
                  { id: 'background', label: 'Colors & BG', icon: Palette },
                  { id: 'effects', label: '3D & Style', icon: Box },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition ${
                    activeTab === id
                      ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-5 md:p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(
                      [
                        { key: 'name', label: 'Full Name' },
                        { key: 'title', label: 'Job Title' },
                        { key: 'company', label: 'Company Name' },
                        { key: 'phone', label: 'Phone Number' },
                        { key: 'whatsapp', label: 'WhatsApp' },
                        { key: 'email', label: 'Email Address' },
                        { key: 'website', label: 'Website' },
                      ] as const
                    ).map(({ key, label }) => (
                      <div key={key} className={key === 'email' || key === 'website' ? 'sm:col-span-2' : ''}>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={details[key]}
                          onChange={(e) => setDetails({ ...details, [key]: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                        />
                      </div>
                    ))}
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Address
                      </label>
                      <input
                        type="text"
                        value={details.address}
                        onChange={(e) => setDetails({ ...details, address: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Logo Upload */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Company Logo
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-xs font-medium text-slate-600 cursor-pointer transition hover:border-slate-400 hover:bg-slate-50">
                        <Upload size={16} className="text-slate-400" />
                        {logo ? 'Change Logo' : 'Upload Logo (PNG / SVG)'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {logo && (
                        <button
                          onClick={() => setLogo(null)}
                          className="flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-600 transition hover:bg-rose-100"
                          title="Remove logo"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'background' && (
                <div className="space-y-6">
                  {/* Quick Theme Presets */}
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                      <Sparkles size={12} /> Quick Themes
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {TEMPLATE_PRESETS.map((preset) => {
                        const active = style.templateId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            onClick={() => applyTemplate(preset.id)}
                            className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                              active
                                ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/15'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <span
                              className="h-7 w-10 shrink-0 rounded-md border border-black/10 shadow-inner"
                              style={{
                                background:
                                  preset.bgType === 'solid'
                                    ? preset.backgroundColor
                                    : preset.gradientCss,
                              }}
                            />
                            <span className="text-xs font-semibold text-slate-800 truncate">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Gradient Gallery */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                      Gradient & macOS Mesh Backgrounds ({GRADIENT_PRESETS.length})
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {GRADIENT_PRESETS.map((g) => {
                        const selected =
                          style.bgType === 'gradient' && style.gradientCss === g.css;
                        return (
                          <button
                            key={g.id}
                            onClick={() => applyGradient(g.css, g.text, g.accent)}
                            title={g.label}
                            className={`group flex flex-col items-center gap-1 rounded-lg p-1 transition ${
                              selected ? 'ring-2 ring-slate-900 bg-slate-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className="h-9 w-full rounded-md border border-black/10 shadow-sm"
                              style={{ background: g.css }}
                            />
                            <span className="text-[9.5px] font-medium text-slate-600 truncate w-full text-center">
                              {g.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Solid Colors */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Solid Colors ({SOLID_COLORS.length})
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                        <span>Custom:</span>
                        <input
                          type="color"
                          value={style.backgroundColor}
                          onChange={(e) => applySolidColor(e.target.value)}
                          className="h-6 w-6 cursor-pointer rounded border border-slate-200 bg-transparent"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-8 gap-2">
                      {SOLID_COLORS.map((c) => {
                        const selected =
                          style.bgType === 'solid' &&
                          style.backgroundColor.toLowerCase() === c.hex.toLowerCase();
                        return (
                          <button
                            key={c.id}
                            onClick={() => applySolidColor(c.hex, c.text, c.accent)}
                            title={c.label}
                            className={`h-8 w-full rounded-lg border transition hover:scale-105 ${
                              selected
                                ? 'ring-2 ring-offset-1 ring-slate-900 border-slate-900'
                                : 'border-black/15'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom 2-Color Gradient Builder */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                        Custom Gradient Mixer
                      </span>
                      <button
                        onClick={() =>
                          setStyle((prev) => ({ ...prev, bgType: 'custom-gradient' }))
                        }
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          style.bgType === 'custom-gradient'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        {style.bgType === 'custom-gradient' ? 'Active' : 'Apply'}
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-slate-600">
                        Start
                        <input
                          type="color"
                          value={style.gradColor1}
                          onChange={(e) =>
                            setStyle((prev) => ({
                              ...prev,
                              bgType: 'custom-gradient',
                              gradColor1: e.target.value,
                            }))
                          }
                          className="h-7 w-7 cursor-pointer rounded border border-slate-200"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-slate-600">
                        End
                        <input
                          type="color"
                          value={style.gradColor2}
                          onChange={(e) =>
                            setStyle((prev) => ({
                              ...prev,
                              bgType: 'custom-gradient',
                              gradColor2: e.target.value,
                            }))
                          }
                          className="h-7 w-7 cursor-pointer rounded border border-slate-200"
                        />
                      </label>
                      <div className="flex-1">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                          <span>Angle</span>
                          <span>{style.gradAngle}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={style.gradAngle}
                          onChange={(e) =>
                            setStyle((prev) => ({
                              ...prev,
                              bgType: 'custom-gradient',
                              gradAngle: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-slate-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Text & Accent Colors + Pattern */}
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      Text Color
                      <input
                        type="color"
                        value={style.textColor}
                        onChange={(e) =>
                          setStyle((prev) => ({ ...prev, textColor: e.target.value }))
                        }
                        className="h-7 w-7 cursor-pointer rounded border border-slate-200"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      Accent Color
                      <input
                        type="color"
                        value={style.accentColor}
                        onChange={(e) =>
                          setStyle((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="h-7 w-7 cursor-pointer rounded border border-slate-200"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Background Pattern
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {PATTERN_OPTIONS.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setStyle((prev) => ({ ...prev, pattern: p.id }))}
                          className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                            style.pattern === p.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'effects' && (
                <div className="space-y-6">
                  {/* Card 3D Effect */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Card 3D Finish
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {CARD_3D_EFFECTS.map((ef) => (
                        <button
                          key={ef.id}
                          onClick={() => setStyle((prev) => ({ ...prev, cardEffect: ef.id }))}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            style.cardEffect === ef.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {ef.label}
                        </button>
                      ))}
                    </div>
                    <label className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 cursor-pointer">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Interactive 3D Tilt & Glare
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Move your mouse over the card preview
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={style.interactiveTilt}
                        onChange={(e) =>
                          setStyle((prev) => ({ ...prev, interactiveTilt: e.target.checked }))
                        }
                        className="h-4 w-4 accent-slate-900"
                      />
                    </label>
                  </div>

                  {/* Name 3D Text Effect */}
                  <div className="border-t border-slate-100 pt-5 space-y-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Name 3D Text Effect
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {TEXT_3D_EFFECTS.map((te) => (
                        <button
                          key={te.id}
                          onClick={() => setStyle((prev) => ({ ...prev, textEffect: te.id }))}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            style.textEffect === te.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {te.label}
                        </button>
                      ))}
                    </div>

                    {style.textEffect !== 'none' && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <div className="flex justify-between text-xs text-slate-600 mb-1">
                            <span className="font-medium">3D Depth Intensity</span>
                            <span className="font-bold">{style.textDepth}</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={8}
                            value={style.textDepth}
                            onChange={(e) =>
                              setStyle((prev) => ({
                                ...prev,
                                textDepth: Number(e.target.value),
                              }))
                            }
                            className="w-full accent-slate-900"
                          />
                        </div>
                        <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                          <span>Also apply 3D effect to Company Name</span>
                          <input
                            type="checkbox"
                            checked={style.apply3DToCompany}
                            onChange={(e) =>
                              setStyle((prev) => ({
                                ...prev,
                                apply3DToCompany: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 accent-slate-900"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Layout, Font, Divider & Toggles */}
                  <div className="border-t border-slate-100 pt-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Font Family
                        </label>
                        <select
                          value={style.fontFamily}
                          onChange={(e) =>
                            setStyle((prev) => ({ ...prev, fontFamily: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium outline-none focus:border-slate-900"
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f.id} value={f.value}>
                              {f.label} ({f.styleTag})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Orientation
                        </label>
                        <select
                          value={style.orientation}
                          onChange={(e) =>
                            setStyle((prev) => ({
                              ...prev,
                              orientation: e.target.value as 'landscape' | 'portrait',
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium outline-none focus:border-slate-900"
                        >
                          <option value="landscape">Landscape</option>
                          <option value="portrait">Portrait</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Divider Line Under Name
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(
                          [
                            { id: 'none', label: 'None' },
                            { id: 'full', label: 'Full Line' },
                            { id: 'gradient', label: 'Fade' },
                            { id: 'accent', label: 'Short' },
                          ] as const
                        ).map((d) => (
                          <button
                            key={d.id}
                            onClick={() =>
                              setStyle((prev) => ({ ...prev, dividerStyle: d.id }))
                            }
                            className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                              style.dividerStyle === d.id
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span className="font-medium">Corner Radius</span>
                        <span className="font-bold">{style.borderRadius}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={28}
                        value={style.borderRadius}
                        onChange={(e) =>
                          setStyle((prev) => ({
                            ...prev,
                            borderRadius: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        Show QR Code
                        <input
                          type="checkbox"
                          checked={style.showQR}
                          onChange={(e) =>
                            setStyle((prev) => ({ ...prev, showQR: e.target.checked }))
                          }
                          className="h-4 w-4 accent-slate-900"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        Show Icons
                        <input
                          type="checkbox"
                          checked={style.showIcons}
                          onChange={(e) =>
                            setStyle((prev) => ({ ...prev, showIcons: e.target.checked }))
                          }
                          className="h-4 w-4 accent-slate-900"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Live Preview & Export */}
          <div className="lg:col-span-7 flex flex-col gap-5 lg:sticky lg:top-20 self-start">
            <div className="relative flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] bg-slate-100/80 p-6 md:p-12 overflow-x-auto">
              <VisitingCardPreview
                cardRef={cardRef}
                details={details}
                style={style}
                logo={logo}
                qrCode={qrCode}
                isExporting={isExporting}
              />
              {style.interactiveTilt && (
                <p className="mt-6 text-[11px] font-medium text-slate-500">
                  Tip: Hover over the card to preview the 3D tilt & sheen effect
                </p>
              )}
            </div>

            {/* Export Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={handleDownloadPNG}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-slate-800"
                >
                  <FileImage size={14} /> PNG (HD)
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-slate-800"
                >
                  <FileText size={14} /> PDF Print
                </button>
                <button
                  onClick={handleDownloadVCF}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:bg-slate-50"
                >
                  <Contact size={14} /> vCard
                </button>
                <button
                  onClick={handleDownloadHTML}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:bg-slate-50"
                >
                  <Code2 size={14} /> HTML
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
