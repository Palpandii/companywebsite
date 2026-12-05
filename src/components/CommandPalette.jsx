import { useEffect, useMemo, useRef, useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Ctrl/Cmd + K quick navigation: jump to any section or run a contact action from the keyboard. */
export default function CommandPalette({ onToast }) {
    const { t, content, lang, setLang } = useLanguage();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    const items = useMemo(() => {
        const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        const sections = [
            { id: 'hero', label: 'Home', keys: 'top start hero' },
            ...content.NAV.slice(0, 4),
            { id: 'process', label: t('process.eyebrow'), keys: 'process steps workflow' },
            ...content.NAV.slice(4, 5),
            { id: 'faq', label: t('faq.title'), keys: 'faq questions help price' },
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

        return [...sections, ...actions];
    }, [content.NAV, lang, onToast, setLang, t]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q ? items.filter((i) => `${i.label} ${i.keys || ''}`.toLowerCase().includes(q)) : items;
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

    useEffect(() => {
        if (!open) return;
        setQuery('');
        setActive(0);
        requestAnimationFrame(() => inputRef.current?.focus());
    }, [open]);

    useEffect(() => setActive(0), [query]);

    useEffect(() => {
        listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [active]);

    if (!open) return null;

    const run = (item) => {
        setOpen(false);
        setTimeout(item.run, 60);
    };

    const onKeyDown = (e) => {
        if (e.key === 'Escape') setOpen(false);
        else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % Math.max(1, filtered.length)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + filtered.length) % Math.max(1, filtered.length)); }
        else if (e.key === 'Enter' && filtered[active]) { e.preventDefault(); run(filtered[active]); }
    };

    let lastGroup = null;
    return (
        <div className="cmd-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
            <div className="cmd-panel" role="dialog" aria-modal="true" aria-label={t('cmd.open')} onKeyDown={onKeyDown}>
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
                    <kbd>Esc</kbd>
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
                                onMouseMove={() => setActive(i)}
                                onClick={() => run(item)}
                            >
                                <span className="cmd-item-icon"><Icon name={item.icon} size={16} /></span>
                                <span className="cmd-item-label">{item.label}</span>
                                <Icon name="enter" size={14} className="cmd-item-enter" />
                            </li>
                        ];
                    })}
                </ul>
                <div className="cmd-footer">
                    <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
                    <span><kbd>↵</kbd> select</span>
                    <span className="cmd-brand">Leno<b>Tech</b></span>
                </div>
            </div>
        </div>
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
            <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
    );
}