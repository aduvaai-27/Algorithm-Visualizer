// ---------------------------------------------------
// GLOBALS
// ---------------------------------------------------

// node colors
var COLOR_DEFAULT = '#FAFAFF';
var COLOR_ACTIVE  = '#f0ad4e';   // yellow  = currently being visited (dequeued)
var COLOR_VISITED = '#28a745';   // green   = fully visited / done
var COLOR_INQUEUE = '#197fd2';   // blue    = sitting inside the queue

class Node {
    constructor() {
        this.exists = false;
        this.x = 0.0;
        this.y = 0.0;
        this.color = 0;
    }

    init(id) {
        this.exists = true;
        this.x = 0.0;
        this.y = 0.0;
        this.color = COLOR_DEFAULT;
    }
}

const CANVAS_W = 700, CANVAS_H = 420;
const NODE_RADIUS = 26;
const NODE_LIM = 101;
const delay = 2000;
var busy = false;
var NODE_COUNT = 0;

var nodes = [];
var adj_matrix = [];
for (let i = 0; i < NODE_LIM; i++) {
    adj_matrix[i] = new Int32Array(NODE_LIM);
    nodes[i] = new Node();
}

// ---------------------------------------------------
// ------------ UTILITY ------------------------------
// ---------------------------------------------------

function showMsg(text, type) {
    var box = document.getElementById('msg');
    if (!box) return;
    box.textContent = text;
    box.className = 'msg ' + (type === undefined ? '' : type);
}

function sleep(ms) {
    return new Promise(function(done) { setTimeout(done, ms); });
}

function darken(hex) {
    var r = parseInt(hex.slice(1,3), 16);
    var g = parseInt(hex.slice(3,5), 16);
    var b = parseInt(hex.slice(5,7), 16);
    return 'rgb(' + Math.max(0, r-40) + ',' + Math.max(0, g-40) + ',' + Math.max(0, b-40) + ')';
}

function isValid(id) {
    if (id < 0 || id >= NODE_LIM) {
        showMsg('Node ID must be in range [0, ' + (NODE_LIM - 1) + ']', 'err');
        return false;
    }
    return true;
}

function nodeExists(id) {
    if (nodes[id].exists) return true;   
    else {
        nodes[id].init();
        NODE_COUNT++;
        return false;
    }
}





function recomputeLayout() {
    if (NODE_COUNT === 0) return;

    var active = new Int32Array(NODE_COUNT);
    var j = 0;
    for (let i = 0; i < NODE_LIM; i++) {
        if (nodes[i].exists) {
            active[j] = i;
            j++;
        }
    }

    var cx = CANVAS_W / 2, cy = CANVAS_H / 2;
    var r  = Math.min(cx, cy) - 55;

    for (let i = 0; i < NODE_COUNT; i++) {
        var angle = (2 * Math.PI * i / NODE_COUNT) - Math.PI / 2;
        var id = active[i];
        nodes[id].x = cx + r * Math.cos(angle);
        nodes[id].y = cy + r * Math.sin(angle);
    }
}

function addEdge() {
    if (busy) return;

    var aVal = document.getElementById('nodeA').value.trim();
    var bVal = document.getElementById('nodeB').value.trim();

    if (aVal === '' || bVal === '') {
        showMsg('Please enter both Node A and Node B!', 'err');
        return;
    }

    var u = parseInt(aVal);
    var v = parseInt(bVal);

    if (isNaN(u) || isNaN(v)) {
        showMsg('Node values must be integers!', 'err');
        return;
    }

    if (u === v) {
        showMsg('Self-loops are not supported.', 'err');
        return;
    }

    if (!isValid(u) || !isValid(v)) return;

    if (adj_matrix[u][v] === 1) {
        showMsg('Edge ' + u + ' to ' + v + ' already exists.', 'err');
        return;
    }

    var existsU = nodeExists(u);
    var existsV = nodeExists(v);

    if (!existsU || !existsV) recomputeLayout();

    adj_matrix[u][v] = 1;
    adj_matrix[v][u] = 1;

    draw();

    showMsg('Edge added: ' + u + ' ↔ ' + v, 'ok');

    document.getElementById('nodeA').value = '';
    document.getElementById('nodeB').value = '';
}

// DRAW — Renders edges (lines) first, then nodes (circles) on the canvas
function draw() {
    const canvas = document.getElementById('graphCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Wipe frame if there are no targets to render 
    if (NODE_COUNT === 0) {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        return;
    }

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    var ids = new Int32Array(NODE_COUNT); 
    var j = 0;
    for (let i = 0; i < NODE_LIM; i++) {
        if (nodes[i] && nodes[i].exists) {
            ids[j] = i;
            j++;
            if (j === NODE_COUNT) break;
        }
    }

    // ------ 1. DRAW EDGES ------
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath(); 

    for (let i = 0; i < NODE_COUNT; i++) {
        let u = ids[i]; 

        for (let k = i + 1; k < NODE_COUNT; k++) {
            let v = ids[k];

            if (adj_matrix[u][v] !== 1) continue; 

            ctx.moveTo(nodes[u].x, nodes[u].y);
            ctx.lineTo(nodes[v].x, nodes[v].y);
        }
    }
    ctx.stroke(); 

    // ------ 2. DRAW NODES ------    
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < NODE_COUNT; i++) {
        let node = nodes[ids[i]];

        ctx.beginPath();
        ctx.arc(node.x, node.y, NODE_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = node.color;
        ctx.strokeStyle = (node.color === COLOR_DEFAULT) ? '#000000' : darken(node.color);
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = (node.color === COLOR_DEFAULT) ? '#1C1C1C' : '#ffffff';
        ctx.fillText(ids[i], node.x, node.y);
    }
}


// DRAW QUEUE — render queue state below the canvas
function drawQueue(queue, front, rear) {
    var container = document.getElementById('queueContainer');
    var label = document.getElementById('queueLabel');
    if (!container || !label) return;
    container.innerHTML = '';

    if (front > rear || rear === -1) {
        label.textContent = 'Queue: (empty)';
        return;
    }
    else label.textContent = 'Queue (front → back):';

    for (var i = front; i <= rear; i++) {
        var box = document.createElement('div');
        box.className = 'q-item' + (i === front ? ' front' : '');
        box.textContent = queue[i];
        container.appendChild(box);
    }
}


async function startBFS() {
    if (busy) return;

    var startVal = document.getElementById('startNode').value.trim();

    if (startVal === '') {
        showMsg('Please enter a start node!', 'err');
        return;
    }

    var start = Number(startVal);

    if (!Number.isInteger(start) || start < 0 || start >= NODE_LIM || !nodes[start].exists) {
        showMsg('Start node not valid!', 'err');
        return;
    }

    // Reset all nodes colors
    for (let i = 0; i < NODE_LIM; i++) {
        if (nodes[i].exists) nodes[i].color = COLOR_DEFAULT;
    }

    busy = true;
    
    // Clear DOM state outputs cleanly
    var traversalElement = document.getElementById('traversal');
    if (traversalElement) traversalElement.textContent = '';
    
    draw();

    var queue = new Int32Array(NODE_LIM);
    var visited = new Uint8Array(NODE_LIM); // 0 = unvisited, 1 = visited
    var front = 0, rear = -1;

    rear++;
    queue[rear] = start;
    visited[start] = 1;
    nodes[start].color = COLOR_INQUEUE;
    
    drawQueue(queue, front, rear);
    draw();
    await sleep(delay);
    showMsg('Enqueued ' + start);

    while (front <= rear) {
        var u = queue[front];
        front++;

        nodes[u].color = COLOR_ACTIVE;
        drawQueue(queue, front, rear);
        draw();

        showMsg('Dequeued ' + u + '. visiting it\'s neighbours');
        
        // Append text node trace updates safely into the UI tracker element
        if (traversalElement) traversalElement.textContent += (traversalElement.textContent === '' ? '' : ' → ') + u;
        
        await sleep(delay);

        for (var v = 0; v < NODE_LIM; v++) {
            if (adj_matrix[u][v] === 0 || visited[v] === 1) continue;
            
            // Enqueue neighbor node
            showMsg('Not visited neighbour of node ' + u + ' found : ' + v);
            rear++;
            queue[rear] = v;
            visited[v] = 1;
            nodes[v].color = COLOR_INQUEUE;

            drawQueue(queue, front, rear);
            draw();
            await sleep(delay);
        }

        nodes[u].color = COLOR_VISITED;
        draw();
        await sleep(delay);
    }

    busy = false;
    showMsg('BFS Traversal completed successfully.', 'ok');
}

draw();