import type { Draftable, Photo } from "./types";

export const showDrafts: boolean = import.meta.env.DEV || import.meta.env.VITE_SHOW_DRAFTS === "true";

export const isDraft = (item: Draftable) => item.confirmed === false;
/** Everything in development, only confirmed entries in production. */
export const visible = <T extends Draftable>(items: T[]) => items.filter((i) => showDrafts || !isDraft(i));
export const visiblePhotos = (photos: Photo[]) => visible(photos).filter((p) => p.src || showDrafts);
/** Files in /public, wherever the site is hosted. */
export const asset = (path: string) => import.meta.env.BASE_URL + path;
