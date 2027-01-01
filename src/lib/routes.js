import projects from '../data/projects.json';

const match = window.location.pathname.match(/^\/projects\/([\w-]+)\/?$/);

/** Slug of the case study being viewed, or null on the home page. */
export const currentSlug = match && projects.some((p) => p.slug === match[1]) ? match[1] : null;

export const projectHref = (slug) => `/projects/${slug}`;

/** Link to a home page section. Case study pages have to go back to the home page first. */
export const sectionHref = (id) => (currentSlug ? `/#${id}` : `#${id}`);
