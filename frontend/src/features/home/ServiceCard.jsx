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
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E2EAE4] bg-white transition-transform duration-200 hover:-translate-y-0.5 ${
        service.featured ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#0B4D22] via-[#15803D] to-[#65A30D] ${
          service.featured
            ? 'aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:h-full'
            : 'aspect-[4/3] lg:h-[210px] lg:aspect-auto'
        }`}
      >
        {!imageError ? (
          <img
            src={service.image}
            alt={service.alt}
            loading={service.featured ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Icon className="h-10 w-10 text-white/90" aria-hidden="true" />
            <span className="text-sm font-medium text-white/95">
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
          <p className="text-xs font-medium text-agro-700">
            <span className="tabular-nums">{service.number.replace(/\.$/, '')}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600">{service.shortLabel}</span>
          </p>

          <h3
            className={`mt-2 font-semibold tracking-tight text-slate-900 ${
              service.featured ? 'text-2xl lg:text-[26px] lg:leading-tight' : 'text-[19px] leading-snug'
            }`}
          >
            {service.title}
          </h3>

          <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">
            {service.description}
          </p>
        </div>

        <p className="mt-5 border-t border-[#E2EAE4] pt-3.5 text-xs leading-relaxed text-slate-500">
          {service.capabilities.join(' · ')}
        </p>
      </div>
    </article>
  );
}
