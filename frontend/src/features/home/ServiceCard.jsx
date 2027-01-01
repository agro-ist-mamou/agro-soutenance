import { useState } from 'react';
import {
  ArrowLeftRight,
  Landmark,
  Leaf,
  Sprout,
  Tractor,
} from 'lucide-react';

const SERVICE_ICONS = {
  Tractor,
  ArrowLeftRight,
  Sprout,
  Leaf,
  Landmark,
};

export function ServiceCard({ service }) {
  const [imageError, setImageError] = useState(false);
  const Icon = SERVICE_ICONS[service.iconName] ?? Leaf;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[20px] border border-[#C6D8C7] bg-agro-cream shadow-[0_10px_28px_-18px_rgba(7,59,26,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-agro-gold hover:shadow-[0_16px_36px_-18px_rgba(7,59,26,0.3)] ${
        service.featured ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden bg-linear-to-br from-[#0B4D22] via-[#0D6E23] to-[#65A30D] ${
          service.featured
            ? 'aspect-16/10 lg:col-span-7 lg:aspect-auto lg:h-full'
            : 'aspect-16/11 lg:h-62.5 lg:aspect-auto'
        }`}
      >
        {!imageError ? (
          <img
            src={service.image}
            alt={service.alt}
            loading={service.featured ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              service.id === 'conseils-agricoles' ? 'object-[50%_18%]' : 'object-center'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-agro-cream">
            <Icon className="h-10 w-10 text-agro-cream/90" aria-hidden="true" />
            <span className="text-sm font-medium text-agro-cream/95">
              {service.title}
            </span>
          </div>
        )}
      </div>

      <div
        className={`flex flex-1 flex-col justify-between p-6 ${
          service.featured ? 'lg:col-span-5 lg:p-7' : 'lg:p-6'
        }`}
      >
        <div>
          <p className="text-xs font-semibold text-agro-700">
            <span className="tabular-nums">{service.number.replace(/\.$/, '')}</span>
            <span className="mx-2 text-[#B8CAB9]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#435648]">{service.shortLabel}</span>
          </p>

          <h3
            className={`mt-2 font-bold tracking-tight text-agro-900 ${
              service.featured ? 'text-2xl lg:text-[26px] lg:leading-tight' : 'text-[19px] leading-snug'
            }`}
          >
            {service.title}
          </h3>

          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#3F5345]">
            {service.description}
          </p>
        </div>

        <p className="mt-5 border-t border-[#DDD6C2] pt-3.5 text-xs font-medium leading-relaxed text-[#4E6153]">
          {service.capabilities.join(' · ')}
        </p>
      </div>
    </article>
  );
}
