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
  Bookmark,
  Save,
  Trash2,
  Copy,
  Pencil,
  Check,
  Loader2,
  Layers,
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
import {
  loadSavedCards,
  persistSavedCards,
  generateCardId,
  getCardBackgroundPreview,
  type SavedCard,
} from '../utils/savedCards';
import { exportElementAsPng, exportElementAsPdf } from '../utils/exportCard';

type TabId = 'details' | 'background' | 'effects' | 'saved';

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
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportMode, setExportMode] = useState<'flat' | '3d'>('flat');

  const [savedCards, setSavedCards] = useState<SavedCard[]>(() => loadSavedCards());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [editingRenameId, setEditingRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const exportStageRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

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

  const slugName = (customLabel?: string) =>
    (customLabel || details.name || 'visiting-card')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'visiting-card';

  const waitForPaint = async () => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 40)))
    );
  };

  const runExport = async (
    format: 'png' | 'pdf',
    overrideMode?: 'flat' | '3d',
    labelOverride?: string,
    orientationOverride?: 'landscape' | 'portrait'
  ) => {
    const mode = overrideMode ?? exportMode;
    const targetEl = mode === '3d' ? exportStageRef.current : cardRef.current;
    if (!targetEl) {
      showToast('Card preview is not ready yet.', 'error');
      return;
    }

    setExportStatus(format === 'png' ? 'Exporting PNG…' : 'Exporting PDF…');
    setIsExporting(true);
    try {
      await waitForPaint();
      const suffix = mode === '3d' ? '-3d' : '';
      const baseName = `${slugName(labelOverride)}${suffix}`;
      if (format === 'png') {
        await exportElementAsPng(targetEl, `${baseName}.png`);
        showToast(mode === '3d' ? '3D PNG downloaded!' : 'HD PNG downloaded!');
      } else {
        await exportElementAsPdf(
          targetEl,
          `${baseName}.pdf`,
          orientationOverride ?? style.orientation,
          mode === '3d'
        );
        showToast(mode === '3d' ? '3D PDF downloaded!' : 'PDF Print downloaded!');
      }
    } catch (err) {
      console.error('Export failed:', err);
      showToast(
        `Could not export ${format.toUpperCase()}. Please try again.`,
        'error'
      );
    } finally {
      setIsExporting(false);
      setExportStatus(null);
    }
  };

  const handleDownloadPNG = () => runExport('png');
  const handleDownloadPDF = () => runExport('pdf');

  // --- Saved Cards Management ---
  const saveListToStorage = (next: SavedCard[]) => {
    setSavedCards(next);
    const ok = persistSavedCards(next);
    if (!ok) {
      showToast('Storage full — try removing a logo or old card.', 'error');
    }
    return ok;
  };

  const openSaveDialog = () => {
    const existing = savedCards.find((c) => c.id === activeCardId);
    const defaultName =
      existing?.label ||
      [details.name, details.company].filter(Boolean).join(' — ') ||
      'My Visiting Card';
    setSaveLabel(defaultName);
    setSaveDialogOpen(true);
  };

  const handleSaveAsNew = () => {
    const trimmed = saveLabel.trim() || details.name || 'Untitled Card';
    const now = Date.now();
    const newCard: SavedCard = {
      id: generateCardId(),
      label: trimmed,
      details: { ...details },
      style: { ...style },
      logo,
      createdAt: now,
      updatedAt: now,
    };
    const next = [newCard, ...savedCards];
    if (saveListToStorage(next)) {
      setActiveCardId(newCard.id);
      setSaveDialogOpen(false);
      showToast(`Saved "${trimmed}"`);
    }
  };

  const handleUpdateActive = () => {
    if (!activeCardId) return handleSaveAsNew();
    const existing = savedCards.find((c) => c.id === activeCardId);
    if (!existing) return handleSaveAsNew();
    const trimmed = saveLabel.trim() || existing.label;
    const next = savedCards.map((c) =>
      c.id === activeCardId
        ? {
            ...c,
            label: trimmed,
            details: { ...details },
            style: { ...style },
            logo,
            updatedAt: Date.now(),
          }
        : c
    );
    if (saveListToStorage(next)) {
      setSaveDialogOpen(false);
      showToast(`Updated "${trimmed}"`);
    }
  };

  const handleLoadCard = (card: SavedCard) => {
    setDetails({ ...card.details });
    setStyle({ ...card.style });
    setLogo(card.logo);
    setActiveCardId(card.id);
    showToast(`Loaded "${card.label}"`);
  };

  const handleQuickDownloadSaved = async (card: SavedCard, format: 'png' | 'pdf') => {
    setDetails({ ...card.details });
    setStyle({ ...card.style });
    setLogo(card.logo);
    setActiveCardId(card.id);
    // Allow loaded card & QR code to render before capture
    await new Promise<void>((resolve) => setTimeout(resolve, 180));
    await runExport(format, exportMode, card.label, card.style.orientation);
  };

  const handleDuplicateCard = (card: SavedCard) => {
    const now = Date.now();
    const copy: SavedCard = {
      ...card,
      id: generateCardId(),
      label: `${card.label} (Copy)`,
      details: { ...card.details },
      style: { ...card.style },
      createdAt: now,
      updatedAt: now,
    };
    if (saveListToStorage([copy, ...savedCards])) {
      showToast(`Duplicated "${card.label}"`);
    }
  };

  const handleDeleteCard = (card: SavedCard) => {
    const next = savedCards.filter((c) => c.id !== card.id);
    saveListToStorage(next);
    if (activeCardId === card.id) setActiveCardId(null);
    showToast(`Deleted "${card.label}"`);
  };

  const handleConfirmRename = (id: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      setEditingRenameId(null);
      return;
    }
    const next = savedCards.map((c) =>
      c.id === id ? { ...c, label: trimmed, updatedAt: Date.now() } : c
    );
    saveListToStorage(next);
    setEditingRenameId(null);
    showToast(`Renamed to "${trimmed}"`);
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

          <div className="flex items-center gap-2">
            <button
              onClick={openSaveDialog}
              className="flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 shadow-sm"
            >
              <Save size={13} />
              Save Card
            </button>
            <button
              onClick={() => {
                setDetails(DEFAULT_DETAILS);
                setStyle(DEFAULT_STYLE);
                setLogo(null);
                setActiveCardId(null);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* Inline Save Card Dialog */}
      {saveDialogOpen && (
        <div className="border-b border-slate-200 bg-slate-900 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-8">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Bookmark size={14} /> Card Name:
            </span>
            <input
              type="text"
              autoFocus
              value={saveLabel}
              onChange={(e) => setSaveLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  activeCardId ? handleUpdateActive() : handleSaveAsNew();
                } else if (e.key === 'Escape') {
                  setSaveDialogOpen(false);
                }
              }}
              placeholder="e.g. Nadeem Personal, Studio Gold..."
              className="min-w-[220px] flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white placeholder-slate-400 outline-none focus:border-sky-400"
            />
            <div className="flex items-center gap-2">
              {activeCardId && (
                <button
                  onClick={handleUpdateActive}
                  className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
                >
                  Update Saved
                </button>
              )}
              <button
                onClick={handleSaveAsNew}
                className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
              >
                {activeCardId ? 'Save as New' : 'Save'}
              </button>
              <button
                onClick={() => setSaveDialogOpen(false)}
                className="rounded-lg border border-white/20 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                title="Cancel"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-lg transition ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-950 text-white'
          }`}
        >
          <span>{toast.text}</span>
          <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
            <X size={13} />
          </button>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Editor Panel */}
          <div className="lg:col-span-5 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-4 border-b border-slate-100 bg-slate-50/70 p-1.5 gap-1">
              {(
                [
                  { id: 'details', label: 'Details', icon: User },
                  { id: 'background', label: 'Colors', icon: Palette },
                  { id: 'effects', label: '3D & Style', icon: Box },
                  { id: 'saved', label: 'Saved', icon: Bookmark },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1 rounded-lg py-2.5 text-[11.5px] font-semibold transition ${
                    activeTab === id
                      ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                  {id === 'saved' && savedCards.length > 0 && (
                    <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-900 px-1 text-[9.5px] font-bold text-white">
                      {savedCards.length}
                    </span>
                  )}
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

              {activeTab === 'saved' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Saved Cards</h3>
                      <p className="text-[11px] text-slate-500">
                        Stored in your browser so you can edit or download anytime
                      </p>
                    </div>
                    <button
                      onClick={openSaveDialog}
                      className="flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-slate-800"
                    >
                      <Save size={12} />
                      Save Current
                    </button>
                  </div>

                  {savedCards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                      <Bookmark size={28} className="text-slate-300 mb-2" />
                      <p className="text-xs font-semibold text-slate-700">
                        No saved cards yet
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-[230px]">
                        Click &ldquo;Save Card&rdquo; above to give this design a name and keep it here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {savedCards.map((card) => {
                        const isActive = card.id === activeCardId;
                        const isRenaming = editingRenameId === card.id;
                        return (
                          <div
                            key={card.id}
                            className={`rounded-xl border p-3 transition ${
                              isActive
                                ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                onClick={() => handleLoadCard(card)}
                                className="h-11 w-16 shrink-0 rounded-lg border border-black/15 shadow-sm overflow-hidden flex flex-col justify-between p-1.5 text-left transition hover:scale-[1.03]"
                                style={{
                                  background: getCardBackgroundPreview(card.style),
                                  color: card.style.textColor,
                                }}
                                title="Click to load this card"
                              >
                                <span
                                  className="h-1 w-5 rounded-full opacity-80"
                                  style={{ backgroundColor: card.style.accentColor }}
                                />
                                <span className="text-[7px] font-bold leading-none truncate">
                                  {card.details.name || 'Card'}
                                </span>
                              </button>

                              <div className="min-w-0 flex-1">
                                {isRenaming ? (
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="text"
                                      autoFocus
                                      value={renameValue}
                                      onChange={(e) => setRenameValue(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleConfirmRename(card.id);
                                        if (e.key === 'Escape') setEditingRenameId(null);
                                      }}
                                      className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs font-semibold outline-none focus:border-slate-900"
                                    />
                                    <button
                                      onClick={() => handleConfirmRename(card.id)}
                                      className="rounded bg-slate-900 p-1 text-white"
                                      title="Save name"
                                    >
                                      <Check size={12} />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-xs font-bold text-slate-900 truncate">
                                      {card.label}
                                    </p>
                                    {isActive && (
                                      <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                        Open
                                      </span>
                                    )}
                                  </div>
                                )}
                                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                  {[card.details.name, card.details.company]
                                    .filter(Boolean)
                                    .join(' • ')}
                                </p>
                                <p className="text-[9.5px] text-slate-400 mt-0.5">
                                  Updated{' '}
                                  {new Date(card.updatedAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                              <button
                                onClick={() => handleLoadCard(card)}
                                className="flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-slate-700"
                              >
                                <Pencil size={10} /> Edit
                              </button>
                              <button
                                onClick={() => handleQuickDownloadSaved(card, 'png')}
                                disabled={isExporting}
                                className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                              >
                                <FileImage size={10} /> PNG
                              </button>
                              <button
                                onClick={() => handleQuickDownloadSaved(card, 'pdf')}
                                disabled={isExporting}
                                className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                              >
                                <FileText size={10} /> PDF
                              </button>
                              <div className="ml-auto flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingRenameId(card.id);
                                    setRenameValue(card.label);
                                  }}
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                  title="Rename card"
                                >
                                  <Pencil size={12} />
                                </button>
                                <button
                                  onClick={() => handleDuplicateCard(card)}
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                  title="Duplicate card"
                                >
                                  <Copy size={12} />
                                </button>
                                <button
                                  onClick={() => handleDeleteCard(card)}
                                  className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  title="Delete card"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Live Preview & Export */}
          <div className="lg:col-span-7 flex flex-col gap-5 lg:sticky lg:top-20 self-start">
            <div className="relative flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] bg-slate-100/80 p-6 md:p-12 overflow-x-auto">
              <VisitingCardPreview
                cardRef={cardRef}
                exportStageRef={exportStageRef}
                details={details}
                style={style}
                logo={logo}
                qrCode={qrCode}
                isExporting={isExporting}
                export3D={exportMode === '3d'}
              />
              {style.interactiveTilt && !isExporting && (
                <p className="mt-6 text-[11px] font-medium text-slate-500">
                  Tip: Hover over the card to preview the 3D tilt & sheen effect
                </p>
              )}
              {exportStatus && (
                <div className="mt-4 flex items-center gap-2 rounded-full bg-slate-950/90 px-4 py-1.5 text-xs font-semibold text-white shadow">
                  <Loader2 size={13} className="animate-spin" />
                  {exportStatus}
                </div>
              )}
            </div>

            {/* Export Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              {/* Flat vs 3D Export Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Layers size={14} className="text-slate-500" />
                  <span>PNG / PDF Export Style</span>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    onClick={() => setExportMode('flat')}
                    className={`rounded-md px-3 py-1 text-[11px] font-bold transition ${
                      exportMode === 'flat'
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Flat Print
                  </button>
                  <button
                    onClick={() => setExportMode('3d')}
                    className={`rounded-md px-3 py-1 text-[11px] font-bold transition ${
                      exportMode === '3d'
                        ? 'bg-slate-950 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    3D Tilted Angle
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={handleDownloadPNG}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {isExporting ? <Loader2 size={14} className="animate-spin" /> : <FileImage size={14} />}
                  {exportMode === '3d' ? '3D PNG' : 'PNG (HD)'}
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {isExporting ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                  {exportMode === '3d' ? '3D PDF' : 'PDF Print'}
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
