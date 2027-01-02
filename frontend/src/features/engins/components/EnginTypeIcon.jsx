import { Package, Sprout, Tractor, Wheat } from 'lucide-react';

export function EnginTypeIcon({ type, className = 'h-4 w-4' }) {
  switch (type) {
    case 'TRACTEUR':
      return <Tractor className={className} aria-hidden="true" />;
    case 'MOISSONNEUSE':
      return <Wheat className={className} aria-hidden="true" />;
    case 'PULVERISATEUR':
      return <Sprout className={className} aria-hidden="true" />;
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}
