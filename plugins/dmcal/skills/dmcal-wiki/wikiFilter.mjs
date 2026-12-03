// GENERATED from src/lib/wiki/filter.ts by scripts/build-skills.mjs — do not edit.
export const WIKI_LINK_PREFIX = "wiki:";
export const WIKI_LIMITS = {
	maxPages: 2e3,
	maxPageBytes: 921600,
	maxTotalBytes: 8388608,
	maxPathLength: 300
};
const FRONT_MATTER = /^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const FRONT_MATTER_LEAD = /^\s*---\r?\n([\s\S]*?)\r?\n---/;
const DM_OPEN = /<!--\s*dm\s*-->/i;
const DM_CLOSE = /<!--\s*\/\s*dm\s*-->/i;
const DM_ANY = /<!--\s*\/?\s*dm\b/i;
const EXTERNAL = /^(https?:|mailto:)/i;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
// A link target: anything on one line except parentheses, or one level of balanced parentheses.
const TARGET = String.raw`(?:[^()\n]|\([^()\n]*\))`;
const IMAGE = new RegExp(String.raw`!\[[^\]]*\]\(${TARGET}*\)`, "g");
const LINK = new RegExp(String.raw`\[([^\]]*)\]\(\s*(${TARGET}+?)(?:\s+"[^"\n]*")?\s*\)`, "g");
const REF_DEF = /^[ \t]{0,3}\[([^\]\n]+)\]:[ \t]*(?:<([^>\n]+)>|(\S+))(?:[ \t]+"[^"\n]*")?[ \t]*$/gm;
const AUTOLINK = /<([^\s<>]+)>/g;
const COMMENT = /<!--[\s\S]*?(?:-->|$)/g;
const RAW_IMG = /<img\b[^>]*>/gi;
const RAW_ANCHOR = /<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a\s*>/gi;
const STRAY_ANCHOR = /<\/?a\b[^>]*>/gi;
// Fail-closed backstop: a published body never names a .md file (wiki: targets drop the extension),
// so any leftover is a link form the rewrite missed and could leak a private note's name.
const MD_NAME = /\.md(?![\w-])/i;
const PATH_OK = /^[A-Za-z0-9 _.'()&,-]+(\/[A-Za-z0-9 _.'()&,-]+)*$/;
const compare = (a, b) => a.localeCompare(b, undefined, {
	numeric: true,
	sensitivity: "base"
});
const bytes = (s) => new TextEncoder().encode(s).length;
function parseFrontMatter(text) {
	const m = FRONT_MATTER.exec(text);
	if (!m) return {
		fields: {},
		body: text.replace(/^﻿/, "")
	};
	const fields = {};
	for (const line of m[1].split(/\r?\n/)) {
		const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*?)\s*$/.exec(line);
		if (kv) fields[kv[1].toLowerCase()] = kv[2].replace(/^["']|["']$/g, "");
	}
	return {
		fields,
		body: text.slice(m[0].length)
	};
}
function stripDm(body) {
	let out = "";
	let rest = body;
	let count = 0;
	for (;;) {
		const open = DM_OPEN.exec(rest);
		if (!open) return {
			body: out + rest,
			count
		};
		out += rest.slice(0, open.index);
		count++;
		const after = rest.slice(open.index + open[0].length);
		const close = DM_CLOSE.exec(after);
		if (!close) return {
			body: out,
			count
		};
		rest = after.slice(close.index + close[0].length);
	}
}
function normalize(parts) {
	const out = [];
	for (const p of parts) {
		if (p === "" || p === ".") continue;
		if (p === "..") {
			if (out.length === 0) return null;
			out.pop();
		} else out.push(p);
	}
	return out.join("/");
}
function dirOf(path) {
	const parts = path.split("/");
	parts.pop();
	return parts;
}
/** Candidate file paths for a link target, in resolution order (see the plan's ruling 1). */
function candidates(fromFile, target) {
	if (target.startsWith("/")) return [normalize(target.split("/"))].filter((x) => !!x);
	const rel = normalize([...dirOf(fromFile), ...target.split("/")]);
	if (target.startsWith("./") || target.startsWith("../")) return rel ? [rel] : [];
	const root = normalize(target.split("/"));
	return [root, rel].filter((x, i, a) => !!x && a.indexOf(x) === i);
}
function safeDecode(s) {
	try {
		return decodeURIComponent(s);
	} catch {
		return s;
	}
}
/** A removal that must never delete a DM marker: a fragment that contains one is kept, so the safety check refuses the page. */
function scrub(m) {
	return DM_ANY.test(m) ? m : "";
}
function rewriteBody(fromFile, body, allFiles, published, dropped, fromPage) {
	const wikiTarget = (rawTarget) => {
		const hash = rawTarget.indexOf("#");
		const target = safeDecode(hash === -1 ? rawTarget : rawTarget.slice(0, hash));
		const anchor = hash === -1 ? "" : rawTarget.slice(hash);
		if (!/\.md$/i.test(target)) return {
			isMd: false,
			page: null,
			target,
			anchor
		};
		const found = candidates(fromFile, target).find((c) => allFiles.has(c));
		const page = found ? found.replace(/\.md$/i, "") : null;
		return {
			isMd: true,
			page: page && published.has(page) ? page : null,
			target,
			anchor
		};
	};
	const local = (rawTarget) => rawTarget.startsWith("#") || SCHEME.test(rawTarget);
	let s = body.replace(COMMENT, scrub);
	s = s.replace(IMAGE, scrub);
	s = s.replace(LINK, (_whole, text, rawTarget) => {
		if (EXTERNAL.test(rawTarget)) return `[${text}](${rawTarget})`;
		if (local(rawTarget)) return text;
		const t = wikiTarget(rawTarget);
		if (!t.isMd) return text;
		if (t.page) return `[${text}](${WIKI_LINK_PREFIX}${t.page}${t.anchor})`;
		dropped.push({
			from: fromPage,
			text,
			target: t.target
		});
		return text;
	});
	s = s.replace(REF_DEF, (m, label, angled, bare) => {
		if (DM_ANY.test(m)) return m;
		const rawTarget = angled ?? bare ?? "";
		if (EXTERNAL.test(rawTarget)) return m;
		if (local(rawTarget)) return "";
		const t = wikiTarget(rawTarget);
		if (!t.isMd) return "";
		if (t.page) return `[${label}]: ${WIKI_LINK_PREFIX}${t.page}${t.anchor}`;
		dropped.push({
			from: fromPage,
			text: label,
			target: t.target
		});
		return "";
	});
	s = s.replace(RAW_ANCHOR, (m, _quote, href, inner) => {
		if (DM_ANY.test(m)) return m;
		return EXTERNAL.test(href) ? `[${inner}](${href})` : inner;
	});
	s = s.replace(STRAY_ANCHOR, scrub);
	s = s.replace(RAW_IMG, scrub);
	s = s.replace(AUTOLINK, (m, target) => DM_ANY.test(m) || EXTERNAL.test(target) ? m : "");
	return s;
}
function lineOf(body, index) {
	return body.slice(0, index).split("\n").length;
}
/** The publish blocker, run by the browser, the skill and again by the server on what it receives. */
export function checkPages(pages) {
	const errors = [];
	const seen = new Set();
	let total = 0;
	let indexBytes = 0;
	for (const p of pages) {
		if (p.path.length > WIKI_LIMITS.maxPathLength) errors.push({
			path: p.path,
			line: null,
			message: "File path is too long"
		});
		else if (!PATH_OK.test(p.path) || p.path.split("/").some((s) => s === "." || s === "..")) {
			errors.push({
				path: p.path,
				line: null,
				message: "Unsupported characters in the file name"
			});
		}
		if (seen.has(p.path)) errors.push({
			path: p.path,
			line: null,
			message: "Two pages have the same path"
		});
		seen.add(p.path);
		const marker = DM_ANY.exec(p.body);
		if (marker) errors.push({
			path: p.path,
			line: lineOf(p.body, marker.index),
			message: "A DM marker is still in the page"
		});
		const mdName = MD_NAME.exec(p.body);
		if (mdName) {
			errors.push({
				path: p.path,
				line: lineOf(p.body, mdName.index),
				message: "A link to a .md note is still in the page — use [text](path.md)"
			});
		}
		const wikiLink = p.body.indexOf("[[");
		if (wikiLink !== -1) {
			errors.push({
				path: p.path,
				line: lineOf(p.body, wikiLink),
				message: "Wiki-style [[links]] are not supported — use [text](path.md)"
			});
		}
		if (DM_ANY.test(p.title)) errors.push({
			path: p.path,
			line: null,
			message: "A DM marker is still in the title"
		});
		if (p.title.length > 200) errors.push({
			path: p.path,
			line: null,
			message: "Title is over 200 characters"
		});
		const lead = FRONT_MATTER_LEAD.exec(p.body);
		if (lead && /^\s*player\s*:\s*["']?false["']?\s*$/im.test(lead[1])) {
			errors.push({
				path: p.path,
				line: 1,
				message: "Page says player: false"
			});
		}
		const size = bytes(p.body);
		if (size > WIKI_LIMITS.maxPageBytes) errors.push({
			path: p.path,
			line: null,
			message: "Page is over 900 KB"
		});
		total += size;
		indexBytes += bytes(p.path) + bytes(p.title) + 64;
	}
	if (total > WIKI_LIMITS.maxTotalBytes) errors.push({
		path: "",
		line: null,
		message: "The wiki is over 8 MB"
	});
	if (indexBytes > 8e5) errors.push({
		path: "",
		line: null,
		message: "The contents list is too large"
	});
	if (pages.length > WIKI_LIMITS.maxPages) errors.push({
		path: "",
		line: null,
		message: "More than 2,000 pages"
	});
	return errors;
}
export function filterWiki(files) {
	const md = files.filter((f) => /\.md$/i.test(f.path));
	const allFiles = new Set(md.map((f) => f.path));
	const chosen = [];
	let privateCount = 0;
	for (const file of md) {
		const { fields, body } = parseFrontMatter(file.text);
		if ((fields.player ?? "").toLowerCase() === "true") chosen.push({
			file,
			fields,
			body,
			path: file.path.replace(/\.md$/i, "")
		});
		else privateCount++;
	}
	const published = new Set(chosen.map((c) => c.path));
	const stripped = {};
	const droppedLinks = [];
	const pages = chosen.map(({ file, fields, body, path }) => {
		const { body: clean, count } = stripDm(body);
		if (count > 0) stripped[path] = count;
		const linked = rewriteBody(file.path, clean, allFiles, published, droppedLinks, path);
		const heading = /^#\s+(.+?)\s*#*\s*$/m.exec(linked);
		const headingText = heading ? heading[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") : null;
		const order = /^-?\d+$/.test(fields.order ?? "") ? Number(fields.order) : null;
		const title = fields.title || headingText || path.split("/").pop();
		return {
			path,
			title,
			order,
			body: linked
		};
	});
	return {
		pages,
		privateCount,
		stripped,
		droppedLinks,
		errors: checkPages(pages)
	};
}
function sortEntries(a, b) {
	if (a.order !== null && b.order !== null && a.order !== b.order) return a.order - b.order;
	if (a.order !== null && b.order === null) return -1;
	if (a.order === null && b.order !== null) return 1;
	return compare(a.title, b.title);
}
export function buildTree(entries) {
	const root = {
		name: "",
		path: "",
		pages: [],
		folders: []
	};
	for (const e of entries) {
		const parts = e.path.split("/");
		parts.pop();
		let node = root;
		for (const part of parts) {
			let next = node.folders.find((x) => x.name === part);
			if (!next) {
				next = {
					name: part,
					path: node.path ? `${node.path}/${part}` : part,
					pages: [],
					folders: []
				};
				node.folders.push(next);
			}
			node = next;
		}
		node.pages.push(e);
	}
	const sort = (n) => {
		n.pages.sort(sortEntries);
		n.folders.sort((a, b) => compare(a.name, b.name));
		n.folders.forEach(sort);
	};
	sort(root);
	return root;
}
export function flattenTree(root) {
	return [...root.pages, ...root.folders.flatMap(flattenTree)];
}
