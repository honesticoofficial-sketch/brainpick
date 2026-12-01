import {
  Brain,
  Smartphone,
  Zap,
  Compass,
  FlaskConical,
  Trophy,
  Sparkles,
  Award,
  AlertTriangle,
  BatteryWarning,
  ShieldCheck,
  Target,
  Eye,
  Layers,
  LayoutGrid,
  Cpu,
  Anchor,
  Hash,
  Radio,
} from 'lucide-react';

export type IconName =
  | 'brain'
  | 'smartphone'
  | 'zap'
  | 'compass'
  | 'flask'
  | 'trophy'
  | 'sparkles'
  | 'award'
  | 'alert'
  | 'battery-warning'
  | 'shield'
  | 'target'
  | 'eye'
  | 'layers'
  | 'grid'
  | 'cpu'
  | 'anchor'
  | 'hash'
  | 'radio';

const iconMap = {
  brain: Brain,
  smartphone: Smartphone,
  zap: Zap,
  compass: Compass,
  flask: FlaskConical,
  trophy: Trophy,
  sparkles: Sparkles,
  award: Award,
  alert: AlertTriangle,
  'battery-warning': BatteryWarning,
  shield: ShieldCheck,
  target: Target,
  eye: Eye,
  layers: Layers,
  grid: LayoutGrid,
  cpu: Cpu,
  anchor: Anchor,
  hash: Hash,
  radio: Radio,
};

export default function TestIcon({
  name,
  className = 'w-6 h-6',
}: {
  name: string;
  className?: string;
}) {
  const IconComponent = iconMap[name as IconName] || Sparkles;
  return <IconComponent className={className} strokeWidth={2} />;
}
