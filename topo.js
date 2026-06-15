var adj = {};       
var nodes = [];     
var busy = false;

var COLOR_DEFAULT  = '#FAFAFF';
var COLOR_ACTIVE   = '#f0ad4e'; 
var COLOR_VISITED  = '#28a745'; 
var COLOR_INSTACK  = '#197fd2'; 
var COLOR_CYCLE    = '#dc3545';
var COLOR_BORDER   = '#aaaaaa';

var nodePos = {};


function showMsg(text, type) {
    var box = document.getElementById('msg');
    box.textContent = text;
    box.className = 'msg ' + (type || '');
}

function sleep(ms) {
    return new Promise(function(done) { setTimeout(done, ms); });
}


function addEdge() {
    if (busy) return;

    var from = Number(document.getElementById('fromInput').value);
    var to   = Number(document.getElementById('toInput').value);

    if (document.getElementById('fromInput').value === '' ||
        document.getElementById('toInput').value   === '') {
        showMsg('Please enter both From and To values!', 'err'); return;
    }

    if (from === to) {
        showMsg('Self loops not allowed in a DAG!', 'err'); return;
    }

    if (!adj[from]) { adj[from] = []; nodes.push(from); }
    if (!adj[to])   { adj[to]   = []; nodes.push(to);   }

    nodes = [...new Set(nodes)].sort(function(a,b){ return a - b; });

    if (!adj[from].includes(to)) {
        adj[from].push(to);
    }

    document.getElementById('fromInput').value = '';
    document.getElementById('toInput').value   = '';

    draw({});
    showMsg('Edge ' + from + ' → ' + to + ' added!', 'ok');
}

function draw(colors, cycleEdge) {
    var canvas = document.getElementById('graphCanvas');
    var ctx    = canvas.getContext('2d');

    var W = 700, H = 420;
    canvas.width  = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    if (nodes.length === 0) return;

    var cx = W / 2, cy = H / 2;
    var r  = Math.min(W, H) / 2 - 60;

    nodePos = {};
    for (var i = 0; i < nodes.length; i++) {
        var angle = (2 * Math.PI * i / nodes.length) - Math.PI / 2;
        nodePos[nodes[i]] = {
            x: cx + r * Math.cos(angle),
            y: cy + r * Math.sin(angle)
        };
    }

    for (var u in adj) {
        for (var j = 0; j < adj[u].length; j++) {
            var v = adj[u][j];
            var isCycleEdge = cycleEdge && cycleEdge.from == u && cycleEdge.to == v;
            drawArrow(ctx, nodePos[u], nodePos[v], isCycleEdge ? COLOR_CYCLE : '#555', isCycleEdge ? 3 : 2);
        }
    }

    for (var i = 0; i < nodes.length; i++) {
        var n   = nodes[i];
        var pos = nodePos[n];
        var col = (colors && colors[n]) ? colors[n] : COLOR_DEFAULT;

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 28, 0, 2 * Math.PI);
        ctx.fillStyle   = col;
        ctx.strokeStyle = col === COLOR_DEFAULT ? COLOR_BORDER : darken(col);
        ctx.lineWidth   = 2;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle    = col === COLOR_DEFAULT ? '#1C1C1C' : '#ffffff';
        ctx.font         = 'bold 16px Arial';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n, pos.x, pos.y);
    }
}


function drawArrow(ctx, from, to, color, lw) {
    var nodeR = 28;
    var dx = to.x - from.x;
    var dy = to.y - from.y;
    var dist = Math.sqrt(dx*dx + dy*dy);

    var startX = from.x + (dx / dist) * nodeR;
    var startY = from.y + (dy / dist) * nodeR;
    var endX   = to.x   - (dx / dist) * nodeR;
    var endY   = to.y   - (dy / dist) * nodeR;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = color || '#555';
    ctx.lineWidth   = lw || 2;
    ctx.stroke();

    var angle = Math.atan2(dy, dx);
    var aLen  = 10;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - aLen * Math.cos(angle - 0.4), endY - aLen * Math.sin(angle - 0.4));
    ctx.lineTo(endX - aLen * Math.cos(angle + 0.4), endY - aLen * Math.sin(angle + 0.4));
    ctx.closePath();
    ctx.fillStyle = color || '#555';
    ctx.fill();
}

function drawStack(stack) {
    var container = document.getElementById('stackContainer');
    var label     = document.getElementById('stackLabel');
    container.innerHTML = '';

    if (stack.length === 0) {
        label.textContent = 'Stack: (empty)';
        return;
    }

    label.textContent = 'Stack (top → bottom):';

    for (var i = stack.length - 1; i >= 0; i--) {
        var box = document.createElement('div');
        box.className = 's-item' + (i === stack.length - 1 ? ' top' : '');
        box.textContent = stack[i];
        container.appendChild(box);
    }
}


function darken(hex) {
    var r = parseInt(hex.slice(1,3), 16);
    var g = parseInt(hex.slice(3,5), 16);
    var b = parseInt(hex.slice(5,7), 16);
    return 'rgb('+Math.max(0,r-40)+','+Math.max(0,g-40)+','+Math.max(0,b-40)+')';
}


async function startTopoSort() {
    if (busy) return;
    if (nodes.length === 0) {
        showMsg('No graph! Add edges first.', 'err'); return;
    }

    busy = true;
    document.getElementById('traversal').textContent = '';
    document.getElementById('stackLabel').textContent = '';
    document.getElementById('stackContainer').innerHTML = '';

    var visited = {};
    var inStack = {};
    for (var i = 0; i < nodes.length; i++) {
        visited[nodes[i]] = false;
        inStack[nodes[i]] = false;
    }

    var colors = {};
    var stack  = [];

    draw(colors);
    showMsg('Step 1: Mark all nodes as NOT visited');
    drawStack(stack);
    await sleep(800);

    var cycleFound = false, cycleEdgeInfo = null;

    for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!visited[n]) {
            showMsg('Node ' + n + ' not visited yet → start DFS from ' + n);
            await sleep(700);
            var result = await dfs(n, visited, inStack, stack, colors);
            if (result && result.cycle) {
                cycleFound = true;
                cycleEdgeInfo = result.cycleEdge;
                break;
            }
        }
    }

    if (cycleFound) {
        draw(colors, cycleEdgeInfo);
        showMsg('⚠ Cycle detected! This is NOT a DAG — topological sort is impossible.', 'err');
        document.getElementById('traversal').textContent = 'Graph contains a cycle → not a DAG!';
        document.getElementById('stackLabel').textContent = '';
    } else {
        var result = stack.slice().reverse();
        document.getElementById('traversal').textContent =
            'Topological Order: [ ' + result.join('  →  ') + ' ]';
        showMsg('Done! Topological Sort complete.', 'ok');
        document.getElementById('stackLabel').textContent =
            'Stack (top → bottom) = Topological Order (read left to right):';
    }
    busy = false;
}


async function dfs(node, visited, inStack, stack, colors) {

    visited[node] = true;
    inStack[node] = true;
    colors[node]  = COLOR_ACTIVE;
    draw(colors);
    showMsg('DFS visiting node: ' + node + '  (marking visited)');
    await sleep(700);

    var neighbours = adj[node] || [];
    for (var i = 0; i < neighbours.length; i++) {
        var nb = neighbours[i];

        if (inStack[nb]) {
            colors[nb]   = COLOR_CYCLE;
            colors[node] = COLOR_CYCLE;
            draw(colors, { from: node, to: nb });
            showMsg('⚠ Back edge ' + node + ' → ' + nb + ' : ' + nb + ' is in DFS path → CYCLE!', 'err');
            await sleep(1200);
            return { cycle: true, cycleEdge: { from: node, to: nb } };
        }

        if (!visited[nb]) {
            colors[node] = COLOR_INSTACK;
            draw(colors);
            showMsg('Edge ' + node + ' → ' + nb + '  :  ' + nb + ' not visited → go deeper');
            await sleep(600);
            var result = await dfs(nb, visited, inStack, stack, colors);
            if (result && result.cycle) return result;
            colors[node] = COLOR_ACTIVE;
            draw(colors);
        } else {
            showMsg('Edge ' + node + ' → ' + nb + '  :  ' + nb + ' already visited, skip');
            await sleep(500);
        }
    }

    inStack[node] = false;
    stack.push(node);
    colors[node] = COLOR_VISITED;
    draw(colors);
    drawStack(stack);
    showMsg('All neighbours of ' + node + ' done → PUSH ' + node + ' onto stack');
    await sleep(800);
    return null;
}


draw({});