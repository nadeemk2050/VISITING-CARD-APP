import React, { useState } from 'react';
import { Phone, MessageCircle, Mail, Globe, MapPin } from 'lucide-react';
import type {
  CardEffect3D,
  DividerStyle,
  PatternStyle,
  TextEffect3D,
} from '../data/cardPresets';

export interface CardDetails {
  name: string;
  title: string;
  company: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
}

export interface CardStyle {
  templateId: string;
  bgType: 'solid' | 'gradient' | 'custom-gradient';
  backgroundColor: string;
  gradientCss: string;
  gradColor1: string;
  gradColor2: string;
  gradAngle: number;
  textColor: string;
  accentColor: string;
  fontFamily: string;
  orientation: 'landscape' | 'portrait';
  dividerStyle: DividerStyle;
  pattern: PatternStyle;
  borderRadius: number;
  showQR: boolean;
  showIcons: boolean;
  cardEffect: CardEffect3D;
  interactiveTilt: boolean;
  textEffect: TextEffect3D;
  textDepth: number;
  apply3DToCompany: boolean;
  borderStyle: string;
}

interface VisitingCardPreviewProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
  exportStageRef?: React.RefObject<HTMLDivElement | null>;
  details: CardDetails;
  style: CardStyle;
  logo: string | null;
  qrCode: string | null;
  isExporting?: boolean;
  export3D?: boolean;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 17, g: 24, b: 39 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function darkenHex(hex: string, amount = 0.45): string {
  const { r, g, b } = hexToRgb(hex);
  const f = 1 - amount;
  return `rgb(${Math.round(r * f)}, ${Math.round(g * f)}, ${Math.round(b * f)})`;
}

function getBackgroundValue(style: CardStyle): string {
  if (style.bgType === 'solid') return style.backgroundColor;
  if (style.bgType === 'custom-gradient') {
    return `linear-gradient(${style.gradAngle}deg, ${style.gradColor1} 0%, ${style.gradColor2} 100%)`;
  }
  return style.gradientCss;
}

function getPatternOverlay(pattern: PatternStyle, textColor: string): React.CSSProperties {
  const { r, g, b } = hexToRgb(textColor);
  const color = `rgba(${r}, ${g}, ${b}, 0.08)`;
  const strongColor = `rgba(${r}, ${g}, ${b}, 0.12)`;

  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${color} 1.25px, transparent 1.25px)`,
        backgroundSize: '18px 18px',
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
      };
    case 'diagonal':
      return {
        backgroundImage: `repeating-linear-gradient(135deg, ${color}, ${color} 1px, transparent 1px, transparent 14px)`,
      };
    case 'rings':
      return {
        backgroundImage: `radial-gradient(circle at 92% 18%, transparent 32px, ${strongColor} 33px, transparent 34px), radial-gradient(circle at 92% 18%, transparent 62px, ${color} 63px, transparent 64px), radial-gradient(circle at 92% 18%, transparent 94px, ${color} 95px, transparent 96px)`,
      };
    default:
      return {};
  }
}

function getText3DStyle(
  effect: TextEffect3D,
  depth: number,
  textColor: string,
  accentColor: string,
  isExporting?: boolean
): React.CSSProperties {
  if (effect === 'none') return {};
  const d = Math.max(1, Math.min(8, depth));
  const { r, g, b } = hexToRgb(textColor);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const isLightText = luminance > 0.55;
  const extrudeColor = isLightText ? 'rgba(0,0,0,0.48)' : darkenHex(textColor, 0.35);
  const extrudeColorLight = isLightText ? 'rgba(0,0,0,0.28)' : 'rgba(15,23,42,0.18)';

  switch (effect) {
    case 'extrude': {
      const layers: string[] = [];
      for (let i = 1; i <= d; i++) {
        layers.push(`${i * 0.7}px ${i * 0.7}px 0 ${i <= 2 ? extrudeColorLight : extrudeColor}`);
      }
      layers.push(`${d + 2}px ${d + 3}px ${d * 2 + 2}px rgba(0,0,0,0.32)`);
      return { textShadow: layers.join(', ') };
    }
    case 'soft':
      return {
        textShadow: `0 ${d * 1.4}px ${d * 3}px rgba(0,0,0,${isLightText ? 0.55 : 0.25}), 0 1px 0 rgba(255,255,255,${isLightText ? 0.15 : 0.5})`,
      };
    case 'long': {
      const layers: string[] = [];
      const steps = d * 2 + 2;
      for (let i = 1; i <= steps; i++) {
        const alpha = Math.max(0.06, 0.28 - i * 0.014);
        layers.push(`${i}px ${i}px 0 rgba(0,0,0,${alpha.toFixed(2)})`);
      }
      return { textShadow: layers.join(', ') };
    }
    case 'emboss':
      return isLightText
        ? { textShadow: `-1px -1px 0 rgba(255,255,255,0.25), 1px 1px ${Math.max(1, d - 1)}px rgba(0,0,0,0.6)` }
        : { textShadow: `-1px -1px 0 rgba(255,255,255,0.9), 1px 1px ${Math.max(1, d)}px rgba(15,23,42,0.3)` };
    case 'metallic':
      return {
        backgroundImage: isLightText
          ? `linear-gradient(180deg, #ffffff 0%, ${accentColor} 48%, #92400e 100%)`
          : `linear-gradient(180deg, #1f2937 0%, ${accentColor} 55%, #0f172a 100%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        filter: `drop-shadow(0 ${Math.max(1, d * 0.5)}px ${d + 1}px rgba(0,0,0,${isLightText ? 0.45 : 0.2}))`,
      };
    case 'neon':
      return {
        textShadow: `0 0 ${d * 2}px ${accentColor}, 0 0 ${d * 4}px ${accentColor}, 0 1px 2px rgba(0,0,0,0.4)`,
      };
    default:
      return {};
  }
}

function getCardShadowStyle(effect: CardEffect3D, accentColor: string): React.CSSProperties {
  switch (effect) {
    case 'flat':
      return { boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)' };
    case 'elevated':
      return {
        boxShadow:
          '0 28px 55px -15px rgba(15, 23, 42, 0.35), 0 12px 24px -10px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255,255,255,0.22)',
      };
    case 'glass':
      return {
        boxShadow:
          '0 24px 50px -12px rgba(15, 23, 42, 0.38), inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(255,255,255,0.1)',
      };
    case 'metallic':
      return {
        boxShadow:
          '0 30px 60px -15px rgba(0, 0, 0, 0.48), 0 10px 22px -8px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255,255,255,0.35)',
      };
    case 'brutalist':
      return {
        boxShadow: `10px 10px 0px 0px ${accentColor}`,
      };
  }
}

export default function VisitingCardPreview({
  cardRef,
  exportStageRef,
  details,
  style,
  logo,
  qrCode,
  isExporting = false,
  export3D = false,
}: VisitingCardPreviewProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const isPortrait = style.orientation === 'portrait';
  const width = isPortrait ? 310 : 540;
  const height = isPortrait ? 520 : 308;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!style.interactiveTilt || isExporting) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    const rotateY = (px - 0.5) * 18;
    const rotateX = (0.5 - py) * 18;
    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  const nameEffectStyle = getText3DStyle(
    style.textEffect,
    style.textDepth,
    style.textColor,
    style.accentColor,
    isExporting
  );

  const companyEffectStyle = style.apply3DToCompany ? nameEffectStyle : {};

  const { r: tr, g: tg, b: tb } = hexToRgb(style.textColor);
  const mutedTextColor = `rgba(${tr}, ${tg}, ${tb}, 0.72)`;
  const subtleLineColor = `rgba(${tr}, ${tg}, ${tb}, 0.2)`;
  const iconBgColor = `rgba(${tr}, ${tg}, ${tb}, 0.1)`;

  const isLeftAccentBorder = style.borderStyle.includes('border-l-');

  const contactItems = [
    details.phone
      ? {
          key: 'phone',
          icon: Phone,
          text: details.phone,
          href: `tel:${details.phone.replace(/\D/g, '')}`,
        }
      : null,
    details.whatsapp
      ? {
          key: 'whatsapp',
          icon: MessageCircle,
          text: details.whatsapp,
          href: `https://wa.me/${details.whatsapp.replace(/\D/g, '')}`,
        }
      : null,
    details.email
      ? {
          key: 'email',
          icon: Mail,
          text: details.email,
          href: `mailto:${details.email}`,
        }
      : null,
    details.website
      ? {
          key: 'website',
          icon: Globe,
          text: details.website,
          href: details.website.startsWith('http') ? details.website : `https://${details.website}`,
        }
      : null,
    details.address
      ? {
          key: 'address',
          icon: MapPin,
          text: details.address,
          href: undefined,
        }
      : null,
  ].filter(Boolean) as {
    key: string;
    icon: React.FC<{ size?: number; strokeWidth?: number }>;
    text: string;
    href?: string;
  }[];

  // Clean divider rendering — replaces the old stubby half-cut black bar
  const renderDivider = () => {
    if (style.dividerStyle === 'none') return null;
    if (style.dividerStyle === 'accent') {
      return (
        <div
          className="h-[2.5px] w-16 rounded-full my-2.5"
          style={{ backgroundColor: style.accentColor }}
        />
      );
    }
    if (style.dividerStyle === 'gradient') {
      return (
        <div
          className="h-[1.5px] w-full rounded-full my-3"
          style={{
            background: `linear-gradient(90deg, ${style.accentColor} 0%, ${subtleLineColor} 65%, transparent 100%)`,
          }}
        />
      );
    }
    // default 'full' clean hairline
    return (
      <div
        className="h-[1px] w-full my-3"
        style={{ backgroundColor: subtleLineColor }}
      />
    );
  };

  const renderContactRow = (item: (typeof contactItems)[number], compact = false) => {
    const Icon = item.icon;
    const isAddress = item.key === 'address';
    const content = (
      <div
        className={`flex items-center gap-2 ${isAddress ? 'items-start' : 'min-w-0'}`}
        style={{ color: style.textColor }}
      >
        {style.showIcons && (
          <span
            className="flex shrink-0 items-center justify-center rounded-full"
            style={{
              width: compact ? '19px' : '21px',
              height: compact ? '19px' : '21px',
              backgroundColor: iconBgColor,
              color: style.accentColor,
              marginTop: isAddress ? '1px' : 0,
            }}
          >
            <Icon size={compact ? 10 : 11} strokeWidth={2.2} />
          </span>
        )}
        <span
          className={`${isAddress ? 'leading-snug break-words' : 'whitespace-nowrap'} ${
            compact ? 'text-[10.5px]' : 'text-[11.5px]'
          } font-medium tracking-[0.01em]`}
        >
          {item.text}
        </span>
      </div>
    );

    if (item.href) {
      return (
        <a
          key={item.key}
          href={item.href}
          target={item.key === 'phone' || item.key === 'email' ? undefined : '_blank'}
          rel="noreferrer"
          className="block transition-opacity hover:opacity-75"
        >
          {content}
        </a>
      );
    }
    return <div key={item.key}>{content}</div>;
  };

  const primaryContacts = contactItems.filter((c) => c.key === 'phone' || c.key === 'whatsapp');
  const digitalContacts = contactItems.filter((c) => c.key === 'email' || c.key === 'website');
  const addressContact = contactItems.find((c) => c.key === 'address');

  return (
    <div
      ref={exportStageRef}
      className="flex items-center justify-center select-none"
      style={{
        perspective: '1200px',
        padding: isExporting && export3D ? '44px 52px' : '0px',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        style={{
          transform: isExporting && export3D
            ? 'rotateX(9deg) rotateY(-14deg) scale(1)'
            : !isExporting && style.interactiveTilt
              ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) ${
                  tilt.active ? 'scale(1.015)' : 'scale(1)'
                }`
              : 'none',
          transition: isExporting
            ? 'none'
            : tilt.active
              ? 'transform 0.08s ease-out'
              : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          ref={cardRef}
          className={`relative overflow-hidden flex flex-col justify-between ${style.borderStyle}`}
          style={{
            width: `${width}px`,
            height: `${height}px`,
            borderRadius: `${style.borderRadius}px`,
            background: getBackgroundValue(style),
            color: style.textColor,
            fontFamily: style.fontFamily,
            padding: isPortrait ? '28px 24px' : '26px 32px',
            borderColor: isLeftAccentBorder ? style.accentColor : undefined,
            ...getCardShadowStyle(style.cardEffect, style.accentColor),
          }}
        >
          {/* Optional subtle geometric pattern overlay */}
          {style.pattern !== 'none' && (
            <div
              className="pointer-events-none absolute inset-0"
              style={getPatternOverlay(style.pattern, style.textColor)}
            />
          )}

          {/* Metallic static sheen */}
          {style.cardEffect === 'metallic' && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0.08) 62%, rgba(255,255,255,0) 100%)',
              }}
            />
          )}

          {/* Frosted glass inner sheen */}
          {style.cardEffect === 'glass' && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0) 100%)',
              }}
            />
          )}

          {/* Interactive 3D hover light glare (hidden during PNG/PDF export) */}
          {!isExporting && style.interactiveTilt && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.06) 35%, transparent 65%)`,
              }}
            />
          )}

          {/* Header: Company / Name / Title / Logo */}
          <div
            className={`relative z-10 flex ${
              isPortrait ? 'flex-col items-start gap-4' : 'items-start justify-between gap-4'
            }`}
          >
            {isPortrait && logo && (
              <img
                src={logo}
                alt="Logo"
                className="h-14 w-14 object-contain rounded-md"
              />
            )}
            <div className="min-w-0 flex-1">
              {details.company && (
                <p
                  className={`font-bold uppercase tracking-[0.14em] ${
                    isPortrait ? 'text-[11px]' : 'text-[11.5px]'
                  } mb-1.5`}
                  style={{
                    color: style.accentColor,
                    ...companyEffectStyle,
                  }}
                >
                  {details.company}
                </p>
              )}
              <h2
                className={`font-extrabold tracking-tight leading-tight ${
                  isPortrait ? 'text-[24px]' : 'text-[26px]'
                }`}
                style={nameEffectStyle}
              >
                {details.name || 'Your Name'}
              </h2>
              {details.title && (
                <p
                  className={`mt-1 font-medium ${isPortrait ? 'text-[12.5px]' : 'text-[12.5px]'}`}
                  style={{ color: mutedTextColor }}
                >
                  {details.title}
                </p>
              )}
            </div>

            {!isPortrait && logo && (
              <img
                src={logo}
                alt="Logo"
                className="h-14 w-14 shrink-0 object-contain rounded-md"
              />
            )}
          </div>

          {/* Clean Divider */}
          <div className="relative z-10">{renderDivider()}</div>

          {/* Contact Section — structured to prevent merging & awkward wrapping */}
          {isPortrait ? (
            <div className="relative z-10 flex flex-col gap-3 mt-auto">
              <div className="flex flex-col gap-2.5">
                {contactItems.map((item) => renderContactRow(item, true))}
              </div>
              {style.showQR && qrCode && (
                <div className="mt-2 flex items-center justify-between pt-3" style={{ borderTop: `1px solid ${subtleLineColor}` }}>
                  <div>
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: style.accentColor }}>
                      Scan to Save
                    </p>
                    <p className="text-[10px]" style={{ color: mutedTextColor }}>
                      Instant vCard contact
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-1.5 shadow-md">
                    <img src={qrCode} alt="Contact QR" className="h-14 w-14 block" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="relative z-10 flex items-end justify-between gap-4 mt-auto">
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <div className="grid grid-cols-1 gap-1.5">
                  {primaryContacts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      {primaryContacts.map((item) => renderContactRow(item, false))}
                    </div>
                  )}
                  {digitalContacts.map((item) => renderContactRow(item, false))}
                  {addressContact && renderContactRow(addressContact, true)}
                </div>
              </div>

              {style.showQR && qrCode && (
                <div className="shrink-0 flex flex-col items-center gap-1">
                  <div className="rounded-lg bg-white p-1.5 shadow-md">
                    <img src={qrCode} alt="Contact QR" className="h-[68px] w-[68px] block" />
                  </div>
                  <span
                    className="text-[8.5px] font-bold uppercase tracking-[0.12em]"
                    style={{ color: mutedTextColor }}
                  >
                    Scan vCard
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
