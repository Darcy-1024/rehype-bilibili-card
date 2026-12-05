import assert from "node:assert/strict";
import { test } from "node:test";
import type { Root } from "hast";
import { toHtml } from "hast-util-to-html";
import { h } from "hastscript";
import {
	BilibiliCardComponent,
	dynamicBilibiliDetailHtml,
	extractBilibiliVideoId,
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

test("converts card HTML to a detail iframe with escaped attributes", () => {
	const card = toHtml(BilibiliCardComponent(properties));
	const html = dynamicBilibiliDetailHtml(`<p>Before</p>${card}`);
	assert.match(html, /^<p>Before<\/p><div class="bilibili-detail-player"/);
	assert.match(html, new RegExp(`<iframe src="https://player\\.bilibili\\.com/player\\.html\\?isOutside=true&amp;bvid=${bvid}&amp;p=1&amp;autoplay=0"`));
	assert.match(html, /title="An &quot;example&quot; &amp; preview"/);
});
