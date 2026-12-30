'use client';

import { useState } from 'react';
import Image from 'next/image';

export interface BoardMember {
  id: string;
  name: string;
  role: string;
  categoryBadge?: string;
  photoUrl: string;
  bio: string;
  isFeatured?: boolean;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  websiteUrl?: string;
  email?: string;
}


function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#1877F2"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function TikTokIcon({
  className = 'h-4 w-4',
  variant = 'light',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#25F4EE"
        d="M18.59 5.69a4.83 4.83 0 0 1-3.77-4.25V1h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V8.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 4 19.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
      />
      <path
        fill="#FE2C55"
        d="M20.39 7.49a4.83 4.83 0 0 1-3.77-4.25V2.8h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V10.2a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.9a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
      />
      <path
        fill={variant === 'dark' ? '#FFFFFF' : '#000000'}
        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
      />
    </svg>
  );
}

function MailIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M2 6.5v11A1.5 1.5 0 0 0 3.5 19H6v-8.2L2 7.8V6.5z"
      />
      <path
        fill="#34A853"
        d="M22 6.5v11a1.5 1.5 0 0 1-1.5 1.5H18v-8.2l4-3V6.5z"
      />
      <path
        fill="#FBBC05"
        d="M18 10.8V6.2l2.2-1.65A1.5 1.5 0 0 1 22 5.75v2.05l-4 3z"
      />
      <path
        fill="#EA4335"
        d="M6 10.8V6.2l6 4.5 6-4.5v4.6l-6 4.5-6-4.5z"
      />
      <path
        fill="#C5221F"
        d="M2 5.75a1.5 1.5 0 0 1 1.8-1.2L6 6.2v4.6l-4-3V5.75z"
      />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="20" height="20" x="2" y="2" rx="5" fill="url(#igGrad)" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

function YouTubeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#FF0000"
        d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8z"
      />
      <path fill="#FFFFFF" d="M9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
    </svg>
  );
}

function WebsiteIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0284C7"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function SocialLinks({
  member,
  variant = 'light',
}: {
  member: BoardMember;
  variant?: 'dark' | 'light';
}) {
  const hasFb = Boolean(member.facebookUrl && member.facebookUrl !== 'https://facebook.com');
  const hasIg = Boolean(member.instagramUrl);
  const hasYt = Boolean(member.youtubeUrl);
  const hasTt = Boolean(member.tiktokUrl && member.tiktokUrl !== 'https://tiktok.com');
  const hasWeb = Boolean(member.websiteUrl);
  const hasEmail = Boolean(member.email);

  const baseClass =
    variant === 'dark'
      ? 'inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent transition hover:scale-110 hover:bg-white/10'
      : 'inline-flex h-7 w-7 items-center justify-center rounded-md bg-transparent transition hover:scale-110 hover:bg-zinc-100';

  const iconSize = variant === 'dark' ? 'h-5 w-5' : 'h-4 w-4';

  // Fallback to default icons if a member has no specific links configured yet
  const showDefaults = !hasFb && !hasIg && !hasYt && !hasTt && !hasWeb && !hasEmail;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {(hasFb || showDefaults) && (
        <a
          href={member.facebookUrl || 'https://facebook.com'}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on Facebook`}
          title="Facebook"
          className={baseClass}
        >
          <FacebookIcon className={iconSize} />
        </a>
      )}
      {hasIg && (
        <a
          href={member.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on Instagram`}
          title="Instagram"
          className={baseClass}
        >
          <InstagramIcon className={iconSize} />
        </a>
      )}
      {hasYt && (
        <a
          href={member.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on YouTube`}
          title="YouTube"
          className={baseClass}
        >
          <YouTubeIcon className={iconSize} />
        </a>
      )}
      {(hasTt || showDefaults) && (
        <a
          href={member.tiktokUrl || 'https://tiktok.com'}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} on TikTok`}
          title="TikTok"
          className={baseClass}
        >
          <TikTokIcon className={iconSize} variant={variant} />
        </a>
      )}
      {hasWeb && (
        <a
          href={member.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.name} Website`}
          title="Website"
          className={baseClass}
        >
          <WebsiteIcon className={iconSize} />
        </a>
      )}
      {(hasEmail || showDefaults) && (
        <a
          href={member.email ? `mailto:${member.email}` : '#'}
          aria-label={`Email ${member.name}`}
          title={member.email || 'Email'}
          className={baseClass}
        >
          <MailIcon className={iconSize} />
        </a>
      )}
    </div>
  );
}


export function BoardTrusteeCard({ member }: { member: BoardMember }) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (member.isFeatured) {
    return (
      <article className="overflow-hidden rounded-2xl border border-amber-500/35 bg-[#2C1A12] text-white shadow-md">
        <div className="grid items-center gap-6 p-6 sm:gap-8 sm:p-10 lg:grid-cols-12">
          {/* Featured Portrait + Social Icons Directly Underneath */}
          <div className="flex flex-col items-center lg:col-span-3">
            <div className="relative aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-[#3E261B] shadow-lg">
              {!imgError ? (
                <Image
                  src={member.photoUrl}
                  alt={`${member.name} — ${member.role}, Film Association of Bhutan`}
                  fill
                  priority
                  sizes="240px"
                  onError={() => setImgError(true)}
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-5xl font-bold text-amber-300">
                  {member.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="mt-3">
              <SocialLinks member={member} variant="dark" />
            </div>
          </div>

          {/* Featured Details */}
          <div className="space-y-4 lg:col-span-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#B45309] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                ★ {member.role}
              </span>
              <span className="rounded-full border border-amber-300/30 bg-white/5 px-3 py-1 text-xs font-semibold text-amber-200">
                Film Association of Bhutan (FAB)
              </span>
            </div>

            <h2 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              {member.name}
            </h2>

            <p
              className={`text-sm leading-relaxed text-amber-50/90 sm:text-base ${
                expanded ? '' : 'line-clamp-4'
              }`}
            >
              {member.bio}
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-white/10 px-4 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20"
              >
                <span>{expanded ? 'Show Less ↑' : 'Read Full Profile ↓'}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const cleanSubtitle =
    member.categoryBadge &&
    member.role.toLowerCase() === member.categoryBadge.toLowerCase()
      ? 'Board Trustee'
      : member.role.replace(/\s*[—•-]\s*.*Category$/i, '').trim() || member.role;

  return (
    <article className="fab-card-hover flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
      <div>
        {/* Top Header: Portrait + Socials on Left, Badge/Name/Role on Right */}
        <div className="flex items-start gap-4">
          <div className="flex shrink-0 flex-col items-center">
            <div className="relative h-28 w-24 overflow-hidden rounded-xl border border-amber-600/30 bg-[#F3F4F7]">
              {!imgError ? (
                <Image
                  src={member.photoUrl}
                  alt={`${member.name} — ${member.role}`}
                  fill
                  sizes="96px"
                  onError={() => setImgError(true)}
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-[family-name:var(--font-oswald)] text-3xl font-bold text-[#2C1A12]">
                  {member.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="mt-2">
              <SocialLinks member={member} variant="light" />
            </div>
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            {member.categoryBadge && (
              <span className="inline-block rounded-md bg-[#EEF6FF] px-2.5 py-0.5 text-[11px] font-bold leading-tight text-[#2C1A12]">
                {member.categoryBadge}
              </span>
            )}
            <h3 className="mt-1.5 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase leading-snug text-[#2C1A12] sm:text-xl">
              {member.name}
            </h3>
            <p className="mt-0.5 text-xs font-bold text-[#B45309]">
              {cleanSubtitle}
            </p>
          </div>
        </div>

        {/* Full-Width Bio Below Header */}
        <p
          className={`mt-4 text-sm leading-relaxed text-zinc-600 ${
            expanded ? '' : 'line-clamp-3'
          }`}
        >
          {member.bio}
        </p>
      </div>

      <div className="mt-4 border-t border-zinc-100 pt-3">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-bold text-[#2C1A12] transition hover:text-[#B45309]"
        >
          {expanded ? 'Show Less ↑' : 'Read More →'}
        </button>
      </div>
    </article>
  );
}
