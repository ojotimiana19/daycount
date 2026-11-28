import {
  Brain,
  Briefcase,
  Compass,
  Heart,
  Users,
  Wallet,
} from 'lucide-react';
import { PillarIconKey } from '../../types/daycount';

interface PillarIconProps {
  iconKey: PillarIconKey;
  className?: string;
}

export function PillarIcon({ iconKey, className = 'w-4 h-4' }: PillarIconProps) {
  switch (iconKey) {
    case 'heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />;
    case 'compass':
    default:
      return <Compass className={className} aria-hidden="true" />;
  }
}
