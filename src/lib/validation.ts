export interface SocialLinksInput {
  facebook?: string;
  youtube?: string;
  tiktok?: string;
}

export function validateBhutanCid(cid?: string | null): string | null {
  const cleaned = (cid || '').trim();
  if (!cleaned) return null; // Optional unless marked required by caller
  if (!/^\d{11}$/.test(cleaned)) {
    return 'Bhutan CID must be exactly 11 digits (e.g., 10204002836).';
  }
  return null;
}

export function validateBhutanPhone(phone?: string | null): string | null {
  const cleaned = (phone || '').replace(/[\s-]/g, '').trim();
  if (!cleaned) return 'Mobile number is required.';
  // Accepts 8-digit Bhutan mobile (17xxxxxx or 77xxxxxx) or +97517xxxxxx / +97577xxxxxx
  if (!/^(\+?975)?(17|77)\d{6}$/.test(cleaned)) {
    return 'Enter a valid 8-digit Bhutan mobile number starting with 17 or 77.';
  }
  return null;
}

export function validateEmail(email?: string | null): string | null {
  const cleaned = (email || '').trim();
  if (!cleaned) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function normalizeAndValidateSocialUrl(
  platform: 'facebook' | 'youtube' | 'tiktok',
  rawUrl?: string | null
): { validUrl: string | null; error: string | null } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { validUrl: null, error: null };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : 'https://' + trimmed;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    return {
      validUrl: null,
      error: `Invalid ${platform} link. Please enter a full URL.`,
    };
  }

  const host = parsed.hostname.toLowerCase();

  if (platform === 'facebook') {
    if (
      host !== 'facebook.com' &&
      !host.endsWith('.facebook.com') &&
      host !== 'fb.com' &&
      !host.endsWith('.fb.com')
    ) {
      return {
        validUrl: null,
        error: 'Facebook URL must be a valid facebook.com or fb.com link.',
      };
    }
  }

  if (platform === 'youtube') {
    if (
      host !== 'youtube.com' &&
      !host.endsWith('.youtube.com') &&
      host !== 'youtu.be'
    ) {
      return {
        validUrl: null,
        error: 'YouTube URL must be a valid youtube.com or youtu.be link.',
      };
    }
  }

  if (platform === 'tiktok') {
    if (host !== 'tiktok.com' && !host.endsWith('.tiktok.com')) {
      return {
        validUrl: null,
        error: 'TikTok URL must be a valid tiktok.com link.',
      };
    }
  }

  return { validUrl: parsed.toString(), error: null };
}

export function validateAllSocialLinks(links: SocialLinksInput): {
  cleaned: { facebook?: string; youtube?: string; tiktok?: string };
  errors: Record<string, string>;
} {
  const cleaned: { facebook?: string; youtube?: string; tiktok?: string } = {};
  const errors: Record<string, string> = {};

  (['facebook', 'youtube', 'tiktok'] as const).forEach((platform) => {
    const res = normalizeAndValidateSocialUrl(platform, links[platform]);
    if (res.error) {
      errors[platform] = res.error;
    } else if (res.validUrl) {
      cleaned[platform] = res.validUrl;
    }
  });

  return { cleaned, errors };
}
