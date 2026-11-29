import { getPublishedNotes } from './notes';
import { getPublishedPosts } from './posts';

/** 首頁「最近」列表的一筆項目，小語與文章共用同一個列表。 */
export type FeedItem =
  | { kind: 'note'; id: string; date: Date; href: string; excerpt: string }
  | { kind: 'post'; id: string; date: Date; href: string; title: string; description?: string };

/**
 * 取得最近的小語與文章，混在一起依日期排序。
 *
 * @param limit 最多回傳幾筆。
 * @returns 依 `date` 由新到舊排序的項目；同一天時小語排在文章前面，各自維持原本的排序。
 */
export async function getLatestFeed(limit: number): Promise<FeedItem[]> {
  const notes: FeedItem[] = (await getPublishedNotes()).map((note) => ({
    kind: 'note',
    id: note.id,
    date: note.data.date,
    href: `/notes/#${note.id}`,
    excerpt: toPlainText(note.body ?? ''),
  }));
  const posts: FeedItem[] = (await getPublishedPosts()).map((post) => ({
    kind: 'post',
    id: post.id,
    date: post.data.date,
    href: `/posts/${post.id}/`,
    title: post.data.title,
    description: post.data.description,
  }));
  return [...notes, ...posts]
    .sort((first, second) => second.date.valueOf() - first.date.valueOf())
    .slice(0, limit);
}

/**
 * 把 Markdown 轉成一行純文字，給摘要顯示用。
 *
 * @param markdown 小語的 Markdown 原文。
 * @returns 拿掉圖片、連結網址、強調與標題等符號後的文字，連續空白與換行合併成一個空白；
 * 只處理小語常見的語法，不是完整的 Markdown 解析。
 */
export function toPlainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*~`]/g, '')
    .replace(/\$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}
