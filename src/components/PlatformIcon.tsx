import {
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Store,
  Video,
} from 'lucide-react';
import { LinkPlatform } from '../types/links';

interface PlatformIconProps {
  platform: LinkPlatform;
  className?: string;
}

export function PlatformIcon({ platform, className = 'w-5 h-5' }: PlatformIconProps) {
  switch (platform) {
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'shopee':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'tokopedia':
      return <Store className={className} aria-hidden="true" />;
    case 'tiktok':
      return <Video className={className} aria-hidden="true" />;
    case 'instagram':
      return <Instagram className={className} aria-hidden="true" />;
    case 'maps':
      return <MapPin className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}

export function getPlatformSurfaceClass(platform: LinkPlatform, isPrimary?: boolean): string {
  if (isPrimary) {
    return 'bg-emerald-700 text-white';
  }
  switch (platform) {
    case 'whatsapp':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200/80';
    case 'shopee':
      return 'bg-orange-50 text-orange-700 border border-orange-200/80';
    case 'tokopedia':
      return 'bg-lime-50 text-lime-800 border border-lime-200/80';
    case 'tiktok':
      return 'bg-stone-100 text-stone-900 border border-stone-200';
    case 'instagram':
      return 'bg-rose-50 text-rose-700 border border-rose-200/80';
    case 'maps':
      return 'bg-sky-50 text-sky-700 border border-sky-200/80';
    default:
      return 'bg-stone-100 text-stone-700 border border-stone-200';
  }
}
