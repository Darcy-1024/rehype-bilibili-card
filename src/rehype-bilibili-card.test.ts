import assert from "node:assert/strict";
import { test } from "node:test";
import type { Root } from "hast";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { h } from "hastscript";
import {
	BilibiliCardComponent,
	dynamicBilibiliDetailHtml,
	extractBilibiliVideoId,
	parseBilibiliVideo,
	rehypeBilibiliCard,
	remarkLeafBilibiliDirective,
	type BilibiliCardProperties,
} from "./index.ts";

const bvid = "BV1GJ411x7h7";
const title = 'An "example" & preview';
const properties: BilibiliCardProperties = { bvid, title };

test("extracts Bilibili video IDs from attributes or a video URL", () => {
	assert.equal(extractBilibiliVideoId({ bvid }), bvid);
	assert.equal(extractBilibiliVideoId({ bvid: "bv1GJ411x7h7" }), bvid);
	assert.equal(extractBilibiliVideoId({ bvid: "av170001" }), "av170001");
	assert.equal(
		extractBilibiliVideoId({ url: `https://www.bilibili.com/video/${bvid}/?p=2` }),
		bvid,
	);
	assert.equal(extractBilibiliVideoId({ bvid: "BV123", url: "not a URL" }), "");
});

test("normalizes ID prefixes and accepts only Bilibili video URLs", () => {
	for (const id of ["BV1GJ411x7h7", "bv1GJ411x7h7", "bV1GJ411x7h7", "Bv1GJ411x7h7", "AV170001", "Av170001"]) {
		const expected = /^bv/i.test(id) ? bvid : "av170001";
		assert.equal(extractBilibiliVideoId({ bvid: id }), expected);
		for (const base of ["https://www.bilibili.com", "https://bilibili.com", "http://m.bilibili.com", "//www.bilibili.com"]) {
			assert.equal(extractBilibiliVideoId({ url: `${base}/video/${id}/?p=3` }), expected);
		}
	}
	for (const url of [
		`https://notbilibili.com/video/${bvid}`,
		`https://www.bilibili.com.evil.com/video/${bvid}`,
		`https://evil.com/?u=bilibili.com/video/${bvid}`,
		`https://www.bilibili.com@evil.com/video/${bvid}`,
		`ftp://www.bilibili.com/video/${bvid}`,
		`https://www.bilibili.com/video/${bvid}extra`,
	]) {
		assert.equal(extractBilibiliVideoId({ url }), "", url);
		assert.equal(BilibiliCardComponent({ url, title }).properties.hidden, true, url);
	}
	assert.equal(extractBilibiliVideoId({ bvid, url: `https://bilibili.com/video/av170001` }), bvid);
	assert.equal(extractBilibiliVideoId(), "");
});

function assertPlayer(cardHtml: string, page: number, start = 0, aspectRatio?: string) {
	const html = dynamicBilibiliDetailHtml(cardHtml);
	const player = fromHtml(html, { fragment: true }).children[0];
	assert.equal(player?.type, "element");
	assert.equal(player.tagName, "div");
	assert.deepEqual(player.properties.className, ["bilibili-detail-player"]);
	assert.equal(player.properties.style, aspectRatio ? `aspect-ratio: ${aspectRatio}` : undefined);
	const iframe = player.children[0];
	assert.equal(iframe?.type, "element");
	assert.equal(iframe.tagName, "iframe");
	const src = new URL(String(iframe.properties.src));
	assert.equal(src.origin, "https://player.bilibili.com");
	assert.equal(src.pathname, "/player.html");
	assert.equal(src.searchParams.get("p"), String(page));
	assert.equal(src.searchParams.get("t"), start > 0 ? String(start) : null);
	assert.equal(src.searchParams.get("autoplay"), "0");
	return src.searchParams;
}

test("preserves multipart URLs and gives explicit page parameters priority", () => {
	const url = `https://www.bilibili.com/video/${bvid}/?p=3`;
	assert.deepEqual(parseBilibiliVideo({ url }), { videoId: bvid, page: 3, start: 0, aspectRatio: undefined });
	for (const [options, page] of [
		[{ url }, 3],
		[{ url, page: "2", p: 4 }, 2],
		[{ url, p: 4 }, 4],
		[{ bvid, page: "3" }, 3],
		[{ url: `//m.bilibili.com/video/${bvid}?page=5` }, 5],
		[{ url, page: 1 }, 1],
	] as const) {
		const card = BilibiliCardComponent({ ...options, title });
		assert.equal(card.properties.href, `https://www.bilibili.com/video/${bvid}/${page > 1 ? `?p=${page}` : ""}`);
		assert.equal(card.properties.dataPage, page > 1 ? String(page) : undefined);
		assert.equal(assertPlayer(toHtml(card), page).get("bvid"), bvid);
	}
	assertPlayer(`<a data-bilibili-card="true" href="${url}">Legacy card</a>`, 3);
	assertPlayer(`<a data-bilibili-card="true" data-page="4" href="${url}">Explicit page</a>`, 4);
});

test("preserves start times, aliases, and validated aspect ratios through rendering", () => {
	const url = `https://bilibili.com/video/AV170001/?p=3&t=45`;
	for (const [options, start, ratio] of [
		[{ url, aspectRatio: "16/9" }, 45, "16/9"],
		[{ url, start: "20", t: 30, aspectRatio: " 4 / 3 " }, 20, "4/3"],
		[{ url, t: 12, aspectRatio: "9/16" }, 12, "9/16"],
		[{ url, start: 0, aspectRatio: 1.5 }, 0, "1.5"],
	] as const) {
		const card = BilibiliCardComponent({ ...options, title });
		assert.equal(card.properties.href, `https://www.bilibili.com/video/av170001/?p=3${start > 0 ? `&t=${start}` : ""}`);
		assert.equal(card.properties.dataStart, start > 0 ? String(start) : undefined);
		assert.equal(card.properties.dataAspectRatio, ratio);
		assert.equal(assertPlayer(toHtml(card), 3, start, ratio).get("aid"), "170001");
	}
	const card = BilibiliCardComponent({ ...properties, t: "15" });
	assert.equal(card.properties.href, `https://www.bilibili.com/video/${bvid}/?t=15`);
	assertPlayer(toHtml(card), 1, 15);
	assertPlayer(`<a data-bilibili-card="true" href="${url.replace("&", "&amp;")}">Legacy card</a>`, 3, 45);
	assertPlayer(`<a data-bilibili-card="true" data-start="0" href="${url.replace("&", "&amp;")}">Explicit start</a>`, 3);
});

test("ignores invalid parameters and prevents iframe style injection", () => {
	for (const value of ["", "-1", -1, "1.5", 1.5, "3abc", "0x10", "1e3", Infinity, NaN, true, "9007199254740992"]) {
		const card = BilibiliCardComponent({ ...properties, page: value, start: value });
		assert.equal(card.properties.href, `https://www.bilibili.com/video/${bvid}/`);
		assert.equal(card.properties.dataPage, undefined);
		assert.equal(card.properties.dataStart, undefined);
		assertPlayer(toHtml(card), 1);
	}
	const url = `https://bilibili.com/video/${bvid}?p=3&t=20`;
	assertPlayer(toHtml(BilibiliCardComponent({ url, title, page: 0, start: -1 })), 3, 20);
	assertPlayer(toHtml(BilibiliCardComponent({ url: `${url}&page=5`, title, page: "invalid", p: 4, t: 0 })), 4);
	assertPlayer(toHtml(BilibiliCardComponent({ url: `https://bilibili.com/video/${bvid}?p=0&t=-5`, title })), 1);
	for (const aspectRatio of ["", "0", 0, -1, Infinity, NaN, "0/9", "16/0", "16/-9", "16/9/2", "auto", "16/9; background:red", '16/9" onmouseover="alert(1)', "1e999"]) {
		const card = BilibiliCardComponent({ ...properties, aspectRatio });
		assert.equal(card.properties.dataAspectRatio, undefined);
		assertPlayer(toHtml(card), 1);
		const rawCard = h("a", { href: card.properties.href, "data-bilibili-card": "true", "data-aspect-ratio": String(aspectRatio) }, title);
		assertPlayer(toHtml(rawCard), 1);
	}
	assertPlayer(`<a data-bilibili-card="true" data-bvid="${bvid}" data-page="2&amp;autoplay=1" data-start="-3">Invalid parameters</a>`, 1);
	const spoofedCard = `<a data-bilibili-card="true" href="https://notbilibili.com/video/${bvid}">Invalid</a>`;
	assert.equal(dynamicBilibiliDetailHtml(spoofedCard), spoofedCard);
});

test("renders a linked card and hides invalid directives", () => {
	const card = BilibiliCardComponent({ ...properties, cover: "//example.com/cover.jpg" });
	assert.equal(card.tagName, "a");
	assert.deepEqual(card.properties, {
		className: ["card-bilibili", "no-styling"],
		href: `https://www.bilibili.com/video/${bvid}/`,
		target: "_blank",
		rel: ["noopener", "noreferrer"],
		dataBilibiliCard: "true",
		dataBvid: bvid,
		dataVideoTitle: title,
	});
	assert.match(toHtml(card), /class="bc-cover"><img src="https:\/\/example\.com\/cover\.jpg"/);
	assert.match(toHtml(card), /class="bc-info"><div class="bc-title">/);
	assert.equal(BilibiliCardComponent({ bvid }).properties.hidden, true);
	assert.equal(BilibiliCardComponent({ title }).properties.hidden, true);
	assert.equal(BilibiliCardComponent(properties, [h("span")]).properties.hidden, true);
});

test("maps a leaf directive to a HAST card", () => {
	const directive = {
		type: "leafDirective",
		name: "bilibili",
		attributes: properties,
		children: [],
		data: { hName: "", hProperties: {} },
	};
	remarkLeafBilibiliDirective()({ type: "root", children: [directive] });
	assert.deepEqual(directive.data, { hName: "bilibili", hProperties: properties });

	const tree: Root = {
		type: "root",
		children: [h(directive.data.hName, directive.data.hProperties)],
	};
	rehypeBilibiliCard()(tree);
	assert.deepEqual(tree.children, [BilibiliCardComponent(properties)]);
});

test("passes optional directive attributes through the remark and rehype plugins", () => {
	const directive = {
		type: "leafDirective",
		name: "bilibili",
		attributes: { ...properties, page: "3", start: "15", aspectRatio: "4/3" },
		children: [],
		data: { hName: "", hProperties: {} },
	};
	remarkLeafBilibiliDirective()({ type: "root", children: [directive] });
	const tree: Root = { type: "root", children: [h(directive.data.hName, directive.data.hProperties)] };
	rehypeBilibiliCard()(tree);
	assertPlayer(toHtml(tree), 3, 15, "4/3");
	const htmlTree = fromHtml(`<bilibili bvid="${bvid}" title="Video" page="3" start="15" aspectRatio="4/3"></bilibili>`, { fragment: true });
	rehypeBilibiliCard()(htmlTree);
	assertPlayer(toHtml(htmlTree), 3, 15, "4/3");
});

test("converts card HTML to a detail iframe with escaped attributes", () => {
	const card = toHtml(BilibiliCardComponent(properties));
	const html = dynamicBilibiliDetailHtml(`<p>Before</p>${card}`);
	assert.match(html, /^<p>Before<\/p><div class="bilibili-detail-player"/);
	assert.match(html, new RegExp(`<iframe src="https://player\\.bilibili\\.com/player\\.html\\?isOutside=true&amp;bvid=${bvid}&amp;p=1&amp;autoplay=0"`));
	assert.match(html, /title="An &quot;example&quot; &amp; preview"/);
});
