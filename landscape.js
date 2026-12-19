"use strict";
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const mobile = w <= 760;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    let seed = 134;
    function random() {
        seed = seed * 16807 % 2147483647;
        return seed / 2147483647;
    }
    ctx.fillStyle = "#f4f0e7";
    ctx.fillRect(0, 0, w, h);
    const sx = w * (mobile ? .79 : .735), sy = h * (mobile ? .54 : .39);
    const radius = Math.min(w * .164, h * .249);
    ctx.fillStyle = "#e64b2b";
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, 2 * Math.PI);
    ctx.fill();
    // Subdivide each ridge with progressively finer irregularities.
    function ridge(points, roughness) {
        let heights = points.map(y => h * (mobile ? .44 + .56 * y : y));
        while (heights.length < w) {
            const next = [heights[0]];
            for (let i = 1; i < heights.length; i++) {
                next.push((heights[i - 1] + heights[i]) / 2 + (random() - .5) * roughness, heights[i]);
            }
            heights = next;
            roughness *= .59;
        }
        return heights;
    }
    function layer(points, color, mist, trees = 0) {
        const heights = ridge(points, Math.min(w * .055, 52));
        const step = w / (heights.length - 1);
        const fill = ctx.createLinearGradient(0, Math.min(...heights), 0, h * .94);
        fill.addColorStop(0, color);
        fill.addColorStop(.85, mist);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, h);
        heights.forEach((y, i) => ctx.lineTo(i * step, y));
        ctx.lineTo(w, h);
        ctx.fill();
        if (!trees)
            return;
        for (let x = 0; x < w; x += 1 + random() * trees * .045) {
            const base = heights[Math.floor(x / step)] + 5;
            const foreground = x < w * .4 ? .48 : 1;
            const size = foreground * trees * (.1 + random() ** 3) * Math.min(w / 980, 1);
            ctx.beginPath();
            ctx.moveTo(x, base - size);
            for (const side of [1, -1]) {
                ctx.moveTo(x, base - size);
                for (let j = 1; j <= 16; j++) {
                    const spread = side * size * (.018 + j * .009);
                    const y = base - size + j * size / 16;
                    ctx.lineTo(x + spread * (.6 + random() * .55), y);
                    ctx.lineTo(x + spread * .28, y - 2);
                }
                ctx.lineTo(x, base + 3);
            }
            ctx.fill();
        }
    }
    layer([.68, .63, .7, .66, .59, .51, .56, .46, .5, .38, .43, .35, .45], "#b8b8af", "#f4f0e7");
    layer([.72, .77, .73, .74, .68, .64, .55, .51, .39, .49, .55, .48, .44], "#737b79", "#f5f2ea");
    layer([.83, .79, .82, .76, .72, .68, .64, .56, .61, .57, .51, .55, .47], "#424c4e", "#e1e0d9", 12);
    layer([.78, .83, .88, .86, .84, .77, .74, .69, .73, .67, .61, .58, .54], "#273132", "#bec1bb", 29);
    layer([.77, .84, .86, .89, .91, .88, .82, .81, .74, .71, .68, .63, .61], "#1d2628", "#535d5c", 58);
    layer([.82, .85, .9, .92, .93, .92, .89, .86, .85, .8, .76, .72, .67], "#141718", "#141718", 116);
    // A small flock above the pass.
    ctx.fillStyle = "#232627";
    for (const [x, y, size] of [[.49, .33, 13], [.525, .3, 8], [.55, .35, 10], [.46, .39, 6], [.51, .37, 5]]) {
        ctx.save();
        ctx.translate(w * (mobile ? x + .02 : x), h * (mobile ? y + .23 : y));
        ctx.rotate(random() - .55);
        const r = size * Math.min(1, w / 800);
        ctx.beginPath();
        ctx.moveTo(-r, -r * .4);
        ctx.quadraticCurveTo(-r * .35, -r * .4, 0, 0);
        ctx.quadraticCurveTo(r * .35, -r * .6, r, -r * .55);
        ctx.quadraticCurveTo(r * .4, -r * .35, 0, r * .24);
        ctx.fill();
        ctx.restore();
    }
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
        const noise = (random() - .5) * Math.min(23, data[i] * .2);
        for (let j = 0; j < 3; j++)
            data[i + j] += noise;
    }
    ctx.putImageData(pixels, 0, 0);
}
new ResizeObserver(paint).observe(canvas);
