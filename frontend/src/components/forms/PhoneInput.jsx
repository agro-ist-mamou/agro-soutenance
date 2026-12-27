import * as CountryFlags from 'country-flag-icons/react/3x2';
import { Check, ChevronDown, Phone, Search, X } from 'lucide-react';
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_COUNTRY_ISO,
  filterCountries,
  resolveActiveCountry,
} from './countries.js';

function CountryFlag({ iso, className }) {
  const FlagComponent = CountryFlags[iso];
  if (!FlagComponent) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-[3px] bg-slate-100 text-[9px] font-semibold text-slate-500 ${className}`}
      >
        {iso}
      </span>
    );
  }
  return createElement(FlagComponent, {
    'aria-hidden': 'true',
    className,
  });
}

const FLAG_CLASS =
  'h-[15px] w-[22px] rounded-[3px] shrink-0 object-cover shadow-[0_0_0_0.5px_rgba(0,0,0,0.14)]';

export function PhoneInput({
  id,
  dialCode,
  phone,
  onDialCodeChange,
  onPhoneChange,
  onBlur,
  error,
  placeholder = '622 00 00 00',
  disabled = false,
}) {
  const [selectedIso, setSelectedIso] = useState(DEFAULT_COUNTRY_ISO);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [openAbove, setOpenAbove] = useState(false);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const optionRefs = useRef(new Map());

  const menuOpen = isOpen && !disabled;
  const activeCountry = resolveActiveCountry(dialCode, selectedIso);

  const filteredCountries = useMemo(
    () => filterCountries(searchQuery),
    [searchQuery],
  );

  const safeHighlightedIndex =
    filteredCountries.length > 0
      ? Math.min(highlightedIndex, filteredCountries.length - 1)
      : -1;

  const listboxId = `${id}-listbox`;
  const activeOption =
    menuOpen && safeHighlightedIndex >= 0
      ? filteredCountries[safeHighlightedIndex]
      : undefined;

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearchQuery('');
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }
    const frameId = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen || !activeOption) {
      return;
    }
    const optionElement = optionRefs.current.get(activeOption.iso);
    optionElement?.scrollIntoView({ block: 'nearest' });
  }, [menuOpen, activeOption]);

  function openDropdown() {
    if (disabled) {
      return;
    }
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenAbove(spaceBelow < 280 && spaceAbove > spaceBelow);
    }
    const currentIndex = filteredCountries.findIndex(
      (country) => country.iso === activeCountry.iso,
    );
    setSearchQuery('');
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    setIsOpen(true);
  }

  function closeDropdown(restoreFocus = false) {
    setIsOpen(false);
    setSearchQuery('');
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function handleSelectCountry(country) {
    setSelectedIso(country.iso);
    onDialCodeChange(country.dialCode);
    setIsOpen(false);
    setSearchQuery('');
    phoneInputRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (disabled) {
      return;
    }
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      if (menuOpen) {
        closeDropdown(false);
      } else {
        openDropdown();
      }
    } else if (event.key === 'Escape' && menuOpen) {
      event.preventDefault();
      closeDropdown(false);
    }
  }

  function handleSearchChange(event) {
    setSearchQuery(event.target.value);
    setHighlightedIndex(0);
  }

  function handleSearchKeyDown(event) {
    const count = filteredCountries.length;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDropdown(true);
      return;
    }
    if (event.key === 'Tab') {
      closeDropdown(false);
      return;
    }
    if (count === 0) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((safeHighlightedIndex + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((safeHighlightedIndex - 1 + count) % count);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(count - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = filteredCountries[safeHighlightedIndex];
      if (chosen) {
        handleSelectCountry(chosen);
      }
    }
  }

  return (
    <div ref={containerRef} className={`relative ${menuOpen ? 'z-40' : ''}`}>
      <div
        className={`flex h-[44px] items-center rounded-[10px] border bg-white transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
          error
            ? 'border-red-500 focus-within:border-red-600'
            : menuOpen
              ? 'border-[#008A2A] ring-2 ring-[#008A2A]/20'
              : 'border-[#CFD8D2] hover:border-[#A8BFAF] focus-within:border-[#008A2A]'
        }`}
      >
        <button
          ref={triggerRef}
          id={`${id}-dial`}
          type="button"
          disabled={disabled}
          onClick={() => (menuOpen ? closeDropdown(false) : openDropdown())}
          onKeyDown={handleTriggerKeyDown}
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? listboxId : undefined}
          aria-label={`Indicatif téléphonique : ${activeCountry.name} (${activeCountry.dialCode})`}
          className="flex h-full shrink-0 items-center gap-1.5 rounded-l-[11px] border-r border-[#DCE5DF] pl-3 pr-2.5 sm:gap-2 sm:pl-3.5 sm:pr-3 hover:bg-[#F3F8F4] disabled:cursor-not-allowed disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-[#F0FDF4]"
        >
          <Phone
            className="h-[18px] w-[18px] shrink-0 text-[#15803D]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <CountryFlag iso={activeCountry.iso} className={FLAG_CLASS} />
          <span className="text-[14px] sm:text-[14.5px] font-medium leading-none text-slate-900 tabular-nums whitespace-nowrap">
            {activeCountry.dialCode}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
              menuOpen ? 'rotate-180 text-[#15803D]' : ''
            }`}
            strokeWidth={2.1}
            aria-hidden="true"
          />
        </button>

        <input
          ref={phoneInputRef}
          id={id}
          name="telephone"
          type="tel"
          autoComplete="tel-national"
          value={phone}
          disabled={disabled}
          onChange={(event) => onPhoneChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full min-w-0 bg-transparent px-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none tabular-nums"
        />
      </div>

      {menuOpen ? (
        <div
          className={`absolute left-0 right-0 z-50 overflow-hidden rounded-xl border border-[#C3D3C7] bg-white shadow-[0_18px_40px_-12px_rgba(11,77,34,0.22)] ${
            openAbove ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
          }`}
        >
          <div className="border-b border-[#E6ECE8] bg-[#F8FBF9] p-2">
            <div className="flex h-10 items-center gap-2 rounded-lg border border-[#CBD8CE] bg-white px-2.5 focus-within:border-[#15803D] focus-within:ring-2 focus-within:ring-[#15803D]/20 transition-colors">
              <Search
                className="h-4 w-4 shrink-0 text-[#15803D]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                placeholder="Rechercher un pays ou +224"
                aria-label="Rechercher un pays ou un indicatif téléphonique"
                aria-autocomplete="list"
                aria-controls={listboxId}
                aria-activedescendant={
                  activeOption ? `${id}-option-${activeOption.iso}` : undefined
                }
                className="w-full min-w-0 bg-transparent text-[14.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setHighlightedIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Effacer la recherche"
                  className="rounded p-0.5 text-slate-400 hover:text-[#15803D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <ul
            id={listboxId}
            role="listbox"
            aria-label="Liste des indicatifs téléphoniques"
            className="max-h-[220px] overflow-y-auto overscroll-contain py-1"
          >
            {filteredCountries.length === 0 ? (
              <li className="px-3.5 py-5 text-center text-sm font-medium text-slate-500">
                Aucun pays trouvé.
              </li>
            ) : (
              filteredCountries.map((country, index) => {
                const isSelected = country.iso === activeCountry.iso;
                const isHighlighted = index === safeHighlightedIndex;
                const showPinnedDivider =
                  searchQuery.trim().length === 0 &&
                  index === 0 &&
                  country.iso === DEFAULT_COUNTRY_ISO;

                return (
                  <li
                    key={country.iso}
                    id={`${id}-option-${country.iso}`}
                    ref={(node) => {
                      if (node) {
                        optionRefs.current.set(country.iso, node);
                      } else {
                        optionRefs.current.delete(country.iso);
                      }
                    }}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectCountry(country)}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm leading-snug cursor-pointer select-none transition-colors ${
                      isSelected
                        ? 'bg-[#ECF8EF] text-[#0B4D22] font-semibold'
                        : isHighlighted
                          ? 'bg-[#F4F9F5] text-slate-900'
                          : 'text-slate-800 hover:bg-[#F4F9F5]'
                    } ${showPinnedDivider ? 'border-b border-[#E6ECE8] mb-0.5' : ''}`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag iso={country.iso} className={FLAG_CLASS} />
                      <span className="truncate">{country.name}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span
                        className={`tabular-nums text-[13.5px] ${
                          isSelected
                            ? 'text-[#0B4D22] font-semibold'
                            : 'text-slate-500 font-medium'
                        }`}
                      >
                        {country.dialCode}
                      </span>
                      {isSelected ? (
                        <Check
                          className="h-4 w-4 text-[#15803D] shrink-0"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-[12.5px] font-medium leading-snug text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
