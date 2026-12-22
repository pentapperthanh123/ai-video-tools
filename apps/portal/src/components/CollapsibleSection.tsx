import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { STORAGE_KEYS } from "../constants/routes";

type CollapsibleSectionProps = {
  sectionKey: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

const readCollapsedMap = (): Record<string, boolean> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COLLAPSED_SECTIONS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeCollapsedState = (sectionKey: string, isOpen: boolean) => {
  try {
    const map = readCollapsedMap();
    map[sectionKey] = isOpen;
    localStorage.setItem(STORAGE_KEYS.COLLAPSED_SECTIONS, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
};

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  sectionKey,
  title,
  subtitle,
  badge,
  rightSlot,
  defaultOpen = true,
  children,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    const map = readCollapsedMap();
    return sectionKey in map ? Boolean(map[sectionKey]) : defaultOpen;
  });

  useEffect(() => {
    const map = readCollapsedMap();
    setIsOpen(sectionKey in map ? Boolean(map[sectionKey]) : defaultOpen);
  }, [sectionKey, defaultOpen]);

  const toggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      writeCollapsedState(sectionKey, next);
      return next;
    });
  };

  return (
    <section className="card collapsible-card">
      <div
        className={`collapsible-header ${isOpen ? "is-open" : ""}`}
        onClick={toggle}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
      >
        <div className="collapsible-header-left">
          <span className="collapsible-chevron">{isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: 7, flexWrap: "wrap" }}>
              <h3 className="card-title">{title}</h3>
              {badge !== undefined ? badge : null}
            </div>
            {subtitle ? <p className="card-subtitle">{subtitle}</p> : null}
          </div>
        </div>
        {rightSlot ? (
          <div className="row-wrap" onClick={(e) => e.stopPropagation()}>
            {rightSlot}
          </div>
        ) : null}
      </div>

      {isOpen ? <div className="collapsible-body">{children}</div> : null}
    </section>
  );
};
