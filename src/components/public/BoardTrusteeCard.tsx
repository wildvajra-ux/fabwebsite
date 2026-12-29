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
  tiktokUrl?: string;
  email?: string;
}

function FacebookIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function MailIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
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
  const fbHref = member.facebookUrl || 'https://facebook.com';
  const ttHref = member.tiktokUrl || 'https://tiktok.com';
  const emailHref = member.email ? `mailto:${member.email}` : '#';

  const baseClass =
    variant === 'dark'
      ? 'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300/30 bg-white/10 text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/25 hover:text-white'
      : 'inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-[#F3F4F7] text-zinc-700 transition hover:border-[#2C1A12] hover:bg-[#2C1A12] hover:text-white';

  return (
    <div className="flex items-center justify-center gap-1.5">
      <a
        href={fbHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${member.name} on Facebook`}
        title="Facebook"
        className={baseClass}
      >
        <FacebookIcon />
      </a>
      <a
        href={ttHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${member.name} on TikTok`}
        title="TikTok"
        className={baseClass}
      >
        <TikTokIcon />
      </a>
      <a
        href={emailHref}
        aria-label={`Email ${member.name}`}
        title={member.email || 'Email'}
        className={baseClass}
      >
        <MailIcon />
      </a>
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
