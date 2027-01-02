import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { currentSlug, sectionHref } from '../lib/routes.js';
import { openProjectPage } from '../lib/transitions.js';
import Icon from './Icon.jsx';
import { COPY, PRICES } from '../data/extras.js';

/** Ctrl/Cmd + K quick navigation: jump to any section or run a contact action from the keyboard. */
export default function CommandPalette({ onToast }) {
  const { t, content, lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const mouseAt = useRef('');

  const items = useMemo(() => {
    const go = (id) => () => {
      if (currentSlug) window.location.href = sectionHref(id);
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };
    const ta = lang === 'ta';
    const sections = [
      { id: 'hero', label: ta ? 'முகப்பு' : 'Home', keys: 'home top start hero' },
      ...content.NAV.slice(0, 1),
      { id: 'process', label: t('process.eyebrow'), keys: 'process steps workflow' },
      ...content.NAV.slice(1, 5),
      { id: 'stack', label: ta ? 'தொழில்நுட்பங்கள்' : 'Stack', keys: 'stack technology tools' },
      { id: 'faq', label: t('faq.title'), keys: 'faq questions help' },
      ...content.NAV.slice(5)
    ].map((s) => ({ group: 'sections', icon: 'arrow', label: s.label, keys: `${s.id} ${s.keys || ''}`, run: go(s.id) }));

    const actions = [
      { icon: 'chat', label: t('cmd.whatsapp'), run: () => window.open(`https://wa.me/${SITE.whatsapp}`, '_blank', 'noopener,noreferrer') },
      { icon: 'phone', label: t('cmd.call', { phone: SITE.phone }), run: () => { window.location.href = SITE.phoneHref; } },
      {
        icon: 'copy',
        label: t('cmd.email'),
        run: async () => {
          try {
            await navigator.clipboard.writeText(SITE.email);
            onToast(t('contact.toastCopied', { email: SITE.email }));
          } catch {
            onToast(t('contact.toastEmail', { email: SITE.email }));
          }
        }
      },
      { icon: 'globe', label: t('cmd.lang'), run: () => setLang(lang === 'en' ? 'ta' : 'en') },
      { icon: 'up', label: t('cmd.top'), run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }
    ].map((a) => ({ ...a, group: 'actions' }));

    // Everything else on the page is searchable too: projects, services, packages, questions, tech.
    const SYN = {
      crackers: 'crackers fireworks pattasu pyro sivakasi deepavali diwali',
      sweets: 'snacks sweets murukku food shop',
      vehicle: 'transport parcel cargo lorry truck logistics courier lr',
      kettimelam: 'wedding marriage invitation kalyanam event',
      money: 'finance loan lending collection money emi interest vatti'
    };
    const openProject = (slug) => () => openProjectPage(content.PROJECTS.find((p) => p.slug === slug));
    const projects = content.PROJECTS.map((p) => ({
      group: 'projects',
      icon: 'layers',
      label: p.title,
      sub: p.category,
      keys: [p.slug, p.badge, p.category, p.tagline, p.cardText, SYN[p.sound] || '', ...(p.tech || []), p.liveUrl || ''].join(' '),
      run: openProject(p.slug)
    }));
    const liveSites = content.PROJECTS.filter((p) => p.liveUrl).map((p) => ({
      group: 'projects',
      icon: 'external',
      label: `${p.liveUrl.replace(/^https?:\/\/(www\.)?/, '')}`,
      sub: t('projects.live'),
      keys: `${p.title} ${p.slug} live site website`,
      run: () => window.open(p.liveUrl, '_blank', 'noopener,noreferrer')
    }));
    const services = content.SERVICES.map((sv) => ({
      group: 'services',
      icon: sv.icon || 'code',
      label: sv.title,
      sub: sv.desc,
      keys: (sv.features || []).join(' '),
      run: go('services')
    }));
    const copy = COPY[lang] || COPY.en;
    const packages = (copy.pricing?.plans || []).map((pl, i) => ({
      group: 'packages',
      icon: 'zap',
      label: `${pl.name}${PRICES[i] ? ` · ${PRICES[i]}` : ''}`,
      sub: pl.text,
      keys: `price cost package plan rate amount விலை கட்டணம் பேக்கேஜ் ${(pl.features || []).join(' ')}`,
      run: go('pricing')
    }));
    const faqs = (copy.faq?.items || []).map((f) => ({
      group: 'faq',
      icon: 'chat',
      label: f.title,
      sub: f.body,
      keys: 'faq question',
      run: go('faq')
    }));
    const tech = (content.STACK || []).flatMap((g) => (g.items || []).map((it) => ({
      group: 'tech',
      icon: g.icon || 'code',
      label: it.name,
      sub: `${g.title} · ${it.note}`,
      keys: 'stack technology tech skill',
      run: go('stack')
    })));
    const contact = [
      { icon: 'pin', label: t('map.directions'), sub: SITE.location, keys: 'map location address office directions visit studio', run: () => window.open(SITE.mapLink, '_blank', 'noopener,noreferrer') },
      { icon: 'mail', label: t('cmd.contactForm'), sub: SITE.email, keys: 'contact form message enquiry quote start project', run: go('contact') }
    ].map((a) => ({ ...a, group: 'actions' }));

    return [...sections, ...projects, ...liveSites, ...services, ...packages, ...faqs, ...tech, ...actions, ...contact];
  }, [content, lang, onToast, setLang, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.filter((i) => i.group === 'sections' || i.group === 'actions');
    const words = q.split(/\s+/);
    const order = ['sections', 'projects', 'services', 'packages', 'faq', 'tech', 'actions'];
    const scored = items
      .map((i) => {
        const label = i.label.toLowerCase();
        const hay = `${label} ${(i.sub || '').toLowerCase()} ${(i.keys || '').toLowerCase()}`;
        if (!words.every((w) => hay.includes(w))) return null;
        const score = label.startsWith(q) ? 0 : label.includes(q) ? 1 : 2;
        return { i, score };
      })
      .filter(Boolean);
    // Group results in a fixed order, best matches first inside each group, max 6 per group
    const out = [];
    order.forEach((g) => {
      scored.filter((x) => x.i.group === g).sort((a, b) => a.score - b.score).slice(0, 6).forEach((x) => out.push(x.i));
    });
    return out;
  }, [items, query]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-command-palette', onOpen);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const close = () => setOpen(false);

  const run = (item) => {
    if (!item) return;
    close();
    setTimeout(item.run, 60);
  };

  const move = (step) => setActive((a) => (a + step + filtered.length) % Math.max(1, filtered.length));

  // On window, so the keys work wherever the focus is while the search is open.
  useEffect(() => {
    if (!open) return undefined;
    const keys = { Escape: close, ArrowDown: () => move(1), ArrowUp: () => move(-1), Enter: () => run(filtered[active]) };
    const onKey = (e) => {
      if (!keys[e.key] || e.isComposing) return; // isComposing: a Tamil keyboard is still finishing a word
      e.preventDefault();
      e.stopPropagation();
      keys[e.key]();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  if (!open) return null;

  // Clicking a result or a key must not take the cursor out of the search box.
  const keepTyping = (e) => e.target !== inputRef.current && e.preventDefault();

  // The list scrolling under a resting mouse also fires mousemove: that must not undo an arrow key.
  const onHover = (e, i) => {
    const at = `${e.clientX},${e.clientY}`;
    if (at !== mouseAt.current) setActive(i);
    mouseAt.current = at;
  };

  let lastGroup = null;
  return (
    <div className="cmd-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="cmd-panel" role="dialog" aria-modal="true" aria-label={t('cmd.open')} onMouseDown={keepTyping}>
        <div className="cmd-search">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('cmd.placeholder')}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={filtered[active] ? `cmd-opt-${active}` : undefined}
          />
          <Key label={t('cmd.close')} onPress={close}>Esc</Key>
        </div>
        <ul className="cmd-list" id="cmd-list" role="listbox" ref={listRef}>
          {filtered.length === 0 && <li className="cmd-empty">{t('cmd.empty')}</li>}
          {filtered.map((item, i) => {
            const heading = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return [
              heading && <li key={`h-${heading}`} className="cmd-group" role="presentation">{t(`cmd.${heading}`)}</li>,
              <li
                key={`${item.group}-${item.label}`}
                id={`cmd-opt-${i}`}
                role="option"
                aria-selected={i === active}
                className={`cmd-item${i === active ? ' is-active' : ''}`}
                onMouseMove={(e) => onHover(e, i)}
                onClick={() => run(item)}
              >
                <span className="cmd-item-icon"><Icon name={item.icon} size={16} /></span>
                <span className="cmd-item-text">
                  <span className="cmd-item-label">{item.label}</span>
                  {item.sub && <span className="cmd-item-sub">{item.sub}</span>}
                </span>
                <Icon name="enter" size={14} className="cmd-item-enter" />
              </li>
            ];
          })}
        </ul>
        <div className="cmd-footer">
          <span><Key label={t('cmd.prev')} onPress={() => move(-1)}>↑</Key><Key label={t('cmd.next')} onPress={() => move(1)}>↓</Key> navigate</span>
          <span><Key label={t('cmd.select')} onPress={() => run(filtered[active])}>↵</Key> select</span>
          <span className="cmd-brand">LenoTech</span>
        </div>
      </div>
    </div>
  );
}

/** A key shown in the search box that can also be clicked or tapped. */
function Key({ label, onPress, children }) {
  return (
    <button type="button" className="cmd-key" aria-label={label} tabIndex={-1} onClick={onPress}>
      <kbd>{children}</kbd>
    </button>
  );
}

export function CommandTrigger() {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className="cmd-trigger"
      aria-label={t('cmd.open')}
      onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
    >
      <Icon name="search" size={16} />
      <span className="cmd-trigger-label">{t('cmd.search')}</span>
    </button>
  );
}
