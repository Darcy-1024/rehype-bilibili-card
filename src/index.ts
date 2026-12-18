import type { Element, Root, RootContent } from "hast";
import { fromHtml } from "hast-util-from-html";
import { h } from "hastscript";
import { visit } from "unist-util-visit";

const BVID_PATTERN = /^(BV[0-9A-Za-z]{10}|av\d+)$/i;

export type BilibiliCardProperties = {
	bvid?: string;
	url?: string;
	title?: string;
	author?: string;
	cover?: string;
	duration?: string;
	badge?: string;
	desc?: string;
	views?: string;
	danmaku?: string;
	page?: string | number;
	p?: string | number;
	start?: string | number;
	t?: string | number;
	aspectRatio?: string | number;
};

function normalizeVideoId(raw: unknown): string {
	const id = typeof raw === "string" ? raw.trim() : "";
	if (!BVID_PATTERN.test(id)) return "";
	return /^bv/i.test(id) ? `BV${id.slice(2)}` : `av${id.slice(2)}`;
}

function parseVideoUrl(raw: unknown): URL | undefined {
	if (typeof raw !== "string") return;
	const value = raw.trim();
	if (!/^(?:https?:)?\/\//i.test(value)) return;
	try {
		const url = new URL(value.startsWith("//") ? `https:${value}` : value);
		if (url.hostname === "bilibili.com" || url.hostname.endsWith(".bilibili.com")) {
			return url;
		}
	} catch {
		return;
	}
}

function parseInteger(raw: unknown, minimum: number): number | undefined {
	const value =
		typeof raw === "string" && /^\d+$/.test(raw.trim()) ? Number(raw) : raw;
	if (typeof value === "number" && Number.isSafeInteger(value) && value >= minimum) {
		return value;
	}
}

function parseAspectRatio(raw: unknown): string | undefined {
	if (typeof raw !== "string" && typeof raw !== "number") return;
	const parts = String(raw).split("/").map((part) => part.trim());
	const positiveNumber = /^(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
	if (
		parts.length > 2 ||
		parts.some((part) =>
			!positiveNumber.test(part) || !Number.isFinite(Number(part)) || Number(part) <= 0
		)
	) return;
	return parts.join("/");
}

/** Resolve a video ID and its playback parameters from card properties. */
export function parseBilibiliVideo(properties?: Record<string, unknown>) {
	const url = parseVideoUrl(properties?.url);
	const urlVideoId = normalizeVideoId(url?.pathname.match(/^\/video\/([^/]+)\/?$/i)?.[1]);
	const params = urlVideoId ? url?.searchParams : undefined;
	return {
		videoId: normalizeVideoId(properties?.bvid) || urlVideoId,
		page:
			parseInteger(properties?.page, 1) ??
			parseInteger(properties?.p, 1) ??
			parseInteger(params?.get("p"), 1) ??
			parseInteger(params?.get("page"), 1) ?? 1,
		start:
			parseInteger(properties?.start, 0) ??
			parseInteger(properties?.t, 0) ??
			parseInteger(params?.get("t"), 0) ?? 0,
		aspectRatio: parseAspectRatio(properties?.aspectRatio ?? properties?.aspectratio),
	};
}

export function extractBilibiliVideoId(
	properties?: Record<string, unknown>,
): string {
	return parseBilibiliVideo(properties).videoId;
}

function normalizeHttpsUrl(raw: unknown): string {
	if (typeof raw !== "string") return "";
	const trimmed = raw.trim();
	if (!trimmed) return "";
	if (trimmed.startsWith("//")) return `https:${trimmed}`;
	if (trimmed.startsWith("http://")) return `https://${trimmed.slice(7)}`;
	if (trimmed.startsWith("https://")) return trimmed;
	return "";
}

export function BilibiliCardComponent(
	properties: Record<string, unknown>,
	children?: RootContent[],
): Element {
	if (children?.length) {
		return h("div", { class: "hidden", hidden: true }, [
			'Invalid directive. ("bilibili" directive must be leaf type "::bilibili{bvid=\\"BV...\\" title=\\"...\\"}")',
		]);
	}

	const { videoId, page, start, aspectRatio } = parseBilibiliVideo(properties);
	const title =
		typeof properties.title === "string" ? properties.title.trim() : "";
	if (!videoId || !title) {
		return h("div", { class: "hidden", hidden: true }, [
			'Invalid bilibili card. ("bvid" and "title" attributes are required)',
		]);
	}

	const href = new URL(`https://www.bilibili.com/video/${videoId}/`);
	if (page > 1) href.searchParams.set("p", String(page));
	if (start > 0) href.searchParams.set("t", String(start));
	const cover = normalizeHttpsUrl(properties.cover);
	const author =
		typeof properties.author === "string" ? properties.author.trim() : "";
	const duration =
		typeof properties.duration === "string" ? properties.duration.trim() : "";
	const badge =
		typeof properties.badge === "string" ? properties.badge.trim() : "";
	const desc =
		typeof properties.desc === "string" ? properties.desc.trim() : "";
	const views =
		typeof properties.views === "string" ? properties.views.trim() : "";
	const danmaku =
		typeof properties.danmaku === "string" ? properties.danmaku.trim() : "";

	const coverNode = cover
		? h("div", { class: "bc-cover" }, [
				h("img", {
					src: cover,
					alt: title,
					loading: "lazy",
					decoding: "async",
					referrerpolicy: "no-referrer",
					"data-no-gallery": "true",
				}),
				...(badge ? [h("span", { class: "bc-badge" }, badge)] : []),
				h("span", { class: "bc-play", "aria-hidden": "true" }),
				...(duration ? [h("span", { class: "bc-duration" }, duration)] : []),
			])
		: null;

	const metaItems = [
		...(author
			? [
					h("span", { class: "bc-author" }, [
						h("span", { class: "bc-up-badge" }, "UP"),
						h("span", { class: "bc-author-name" }, author),
					]),
				]
			: []),
		...(views ? [h("span", { class: "bc-stat bc-views" }, views)] : []),
		...(danmaku ? [h("span", { class: "bc-stat bc-danmaku" }, danmaku)] : []),
		h("span", { class: "bc-brand", "aria-hidden": "true" }),
	];

	const infoNode = h("div", { class: "bc-info" }, [
		h("div", { class: "bc-title" }, title),
		...(desc ? [h("div", { class: "bc-desc" }, desc)] : []),
		h("div", { class: "bc-meta" }, metaItems),
	]);

	return h(
		"a",
		{
			class: "card-bilibili no-styling",
			href: href.href,
			target: "_blank",
			rel: "noopener noreferrer",
			"data-bilibili-card": "true",
			"data-bvid": videoId,
			"data-video-title": title,
			...(page > 1 ? { "data-page": String(page) } : {}),
			...(start > 0 ? { "data-start": String(start) } : {}),
			...(aspectRatio ? { "data-aspect-ratio": aspectRatio } : {}),
		},
		coverNode ? [coverNode, infoNode] : [infoNode],
	);
}

const escapeHtmlAttr = (value: string): string =>
	value
		.replaceAll("&", "&amp;")
		.replaceAll('"', "&quot;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");

export function dynamicBilibiliDetailHtml(html: string): string {
	if (!html.includes("data-bilibili-card")) return html;
	return html.replace(
		/<a\b[^>]*\bdata-bilibili-card(?:=["'][^"']*["'])?[^>]*>[\s\S]*?<\/a>/gi,
		(cardHtml) => {
			const tree = fromHtml(cardHtml, { fragment: true });
			const node = tree.children[0];
			if (node?.type !== "element" || node.tagName !== "a") return cardHtml;
			const { videoId, page, start, aspectRatio } = parseBilibiliVideo({
				bvid: node.properties.dataBvid,
				url: node.properties.href,
				page: node.properties.dataPage,
				start: node.properties.dataStart,
				aspectRatio: node.properties.dataAspectRatio,
			});
			if (!videoId) return cardHtml;
			let fallbackTitle = "";
			visit(tree, "element", (child) => {
				const cls = child.properties.className;
				if (
					Array.isArray(cls) &&
					cls.includes("bc-title") &&
					child.children[0]?.type === "text"
				) {
					fallbackTitle = child.children[0].value.trim();
				}
			});
			const title =
				typeof node.properties.dataVideoTitle === "string" &&
				node.properties.dataVideoTitle
					? node.properties.dataVideoTitle
					: fallbackTitle || "Bilibili video player";
			const paramKey = /^av\d+$/i.test(videoId) ? "aid" : "bvid";
			const paramVal =
				paramKey === "aid" ? videoId.replace(/^av/i, "") : videoId;
			const playerSrc = `https://player.bilibili.com/player.html?isOutside=true&${paramKey}=${encodeURIComponent(paramVal)}&p=${page}&autoplay=0${start > 0 ? `&t=${start}` : ""}`;
			const style = aspectRatio ? ` style="aspect-ratio: ${escapeHtmlAttr(aspectRatio)}"` : "";
			return `<div class="bilibili-detail-player" data-bilibili-card="true"${style}><iframe src="${escapeHtmlAttr(playerSrc)}" title="${escapeHtmlAttr(title)}" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy"></iframe></div>`;
		},
	);
}

interface DirectiveAstNode {
	type: string;
	name?: string;
	attributes?: Record<string, string>;
	children?: unknown[];
	data?: {
		hName?: string;
		hProperties?: Record<string, unknown>;
	};
}

export function remarkLeafBilibiliDirective(): (tree: unknown) => void {
	return (tree: unknown): void => {
		visit(tree as Parameters<typeof visit>[0], (rawNode) => {
			const node = rawNode as unknown as DirectiveAstNode;
			if (
				node.type === "leafDirective" &&
				node.name?.toLowerCase() === "bilibili"
			) {
				node.data ??= {};
				const hast = h("bilibili", node.attributes);
				node.data.hName = hast.tagName;
				node.data.hProperties = hast.properties;
			}
		});
	};
}

export function rehypeBilibiliCard(): (tree: Root) => void {
	return (tree: Root): void => {
		visit(tree, "element", (node, index, parent) => {
			if (node.tagName === "bilibili" && parent && typeof index === "number") {
				parent.children[index] = BilibiliCardComponent(
					node.properties,
					node.children,
				);
			}
		});
	};
}
