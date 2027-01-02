import { z } from "zod";

// Everything that touches Workers KV is in this file. The notes can't live in a
// variable: Cloudflare runs many copies of this Worker and stops them at any
// time, so a note kept in one copy's memory would be missing in the next call.

export const Category = z.enum(["call", "meeting", "task", "other"]);

// What list_notes returns: enough to choose a note, without its full text.
export const NoteSummary = z.object({
	id: z.string(),
	title: z.string(),
	category: Category,
	createdAt: z.string().describe("ISO 8601 date and time, in UTC"),
});

export const Note = NoteSummary.extend({ body: z.string() });

export type NoteSummary = z.infer<typeof NoteSummary>;
export type Note = z.infer<typeof Note>;

const PREFIX = "note:";

// KV lists keys in alphabetical order. Counting down from a large number makes
// the newest note's ID the smallest, so the newest notes are listed first.
export const NOTE_ID = /^\d{13}-[0-9a-f]{8}$/;

function newId(now: Date): string {
	const countdown = String(9_999_999_999_999 - now.getTime()).padStart(13, "0");
	return `${countdown}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function createNote(
	kv: KVNamespace,
	input: Pick<Note, "title" | "body" | "category">,
): Promise<Note> {
	const now = new Date();
	const summary: NoteSummary = {
		id: newId(now),
		title: input.title,
		category: input.category,
		createdAt: now.toISOString(),
	};
	const note: Note = { ...summary, body: input.body };
	// The summary is also saved as KV metadata, which list() returns with each key.
	// So listing notes is one read, not one read per note.
	await kv.put(PREFIX + note.id, JSON.stringify(note), { metadata: summary });
	return note;
}

export async function getNote(kv: KVNamespace, id: string): Promise<Note | undefined> {
	const stored = await kv.get(PREFIX + id, "json");
	return stored === null ? undefined : Note.parse(stored);
}

export async function listNotes(
	kv: KVNamespace,
	limit: number,
	cursor?: string,
): Promise<{ notes: NoteSummary[]; nextCursor?: string }> {
	const page = await kv.list({ prefix: PREFIX, limit, cursor });
	return {
		notes: page.keys.map((key) => NoteSummary.parse(key.metadata)),
		...(page.list_complete ? {} : { nextCursor: page.cursor }),
	};
}

export async function deleteNote(kv: KVNamespace, id: string): Promise<void> {
	await kv.delete(PREFIX + id);
}
