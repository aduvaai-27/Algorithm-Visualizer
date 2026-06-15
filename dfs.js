var COLOR_DEFAULT = "#FAFAFF";
var COLOR_ACTIVE = "#f0ad4e"; 
var COLOR_VISITED = "#28a745"; 
var COLOR_INSTACK = "#9b59b6"; 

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

const CANVAS_W = 700,
  CANVAS_H = 420;
const NODE_RADIUS = 26;
const NODE_LIM = 101;
var busy = false;
var NODE_COUNT = 0;
const delay = 2000;

var nodes = [];
var adj_matrix = [];
for (let i = 0; i < NODE_LIM; i++) {
  adj_matrix[i] = new Int32Array(NODE_LIM);
  nodes[i] = new Node();
}


function showMsg(text, type) {
  var box = document.getElementById("msg");
  if (!box) return;
  box.textContent = text;
  box.className = "msg " + (type === undefined ? "" : type);
}

function sleep(ms) {
  return new Promise(function (done) {
    setTimeout(done, ms);
  });
}

function darken(hex) {
  var r = parseInt(hex[1] + hex[2], 16);
  var g = parseInt(hex[3] + hex[4], 16);
  var b = parseInt(hex[5] + hex[6], 16);

  return `rgb(${r - 40},${g - 40},${b - 40})`;
}

function isValid(id) {
  if (id < 0 || id >= NODE_LIM) {
    showMsg("Node ID must be in range [0, " + (NODE_LIM - 1) + "]", "err");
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

  var active = [];
  var j = 0;

  for (var i = 0; i < NODE_LIM; i++) {
    if (nodes[i].exists) {
      active[j++] = i;
    }
  }

  var cx = CANVAS_W / 2;
  var cy = CANVAS_H / 2;
  var r = Math.min(cx, cy) - 55;

  for (var i = 0; i < active.length; i++) {
    var angle = (2 * Math.PI * i) / active.length - Math.PI / 2;
    var id = active[i];

    nodes[id].x = cx + r * Math.cos(angle);
    nodes[id].y = cy + r * Math.sin(angle);
  }
}

function addEdge() {
  if (busy) return;

  var aVal = document.getElementById("nodeA").value.trim();
  var bVal = document.getElementById("nodeB").value.trim();

  if (aVal === "" || bVal === "") {
    showMsg("Please enter both Node A and Node B!", "err");
    return;
  }

  var u = parseInt(aVal);
  var v = parseInt(bVal);

  if (isNaN(u) || isNaN(v)) {
    showMsg("Node values must be integers!", "err");
    return;
  }

  if (u === v) {
    showMsg("Self-loops are not supported.", "err");
    return;
  }

  if (!isValid(u) || !isValid(v)) return;

  if (adj_matrix[u][v] === 1) {
    showMsg("Edge " + u + " ↔ " + v + " already exists.", "err");
    return;
  }

  var existsU = nodeExists(u);
  var existsV = nodeExists(v);

  if (!existsU || !existsV) recomputeLayout();

  adj_matrix[u][v] = 1;
  adj_matrix[v][u] = 1;

  draw();

  showMsg("Edge added: " + u + " ↔ " + v, "ok");

  document.getElementById("nodeA").value = "";
  document.getElementById("nodeB").value = "";
}

function draw() {
  const canvas = document.getElementById("graphCanvas");
  canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (NODE_COUNT === 0) return;

  var ids = [];
  var cnt = 0;

  for (var i = 0; i < NODE_LIM; i++) {
    if (nodes[i].exists) {
      ids[cnt] = i;
      cnt++;
    }
  }

  // DRAWING EDGES
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;

  for (var i = 0; i < ids.length; i++) {
    var u = ids[i];
    for (var k = i + 1; k < ids.length; k++) {
      var v = ids[k];
      if (adj_matrix[u][v] !== 1) continue;
      ctx.beginPath();
      ctx.moveTo(nodes[u].x, nodes[u].y);
      ctx.lineTo(nodes[v].x, nodes[v].y);
      ctx.stroke();
    }
  }

  // DRAW NODES
  ctx.font = "bold 15px Arial";  
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (var i = 0; i < ids.length; i++) {
    var node = nodes[ids[i]];

    ctx.beginPath();
    ctx.arc(node.x, node.y, NODE_RADIUS, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    if (node.color === COLOR_DEFAULT) ctx.fillStyle = "#1C1C1C";
    else ctx.fillStyle = "#ffffff";
    ctx.fillText(ids[i], node.x, node.y);
  }
}

function drawStack(stack, stackTop) {
  var container = document.getElementById("stackContainer");
  var label = document.getElementById("stackLabel");
  container.innerHTML = "";

  if (stackTop < 0) {
    label.textContent = "Stack: (empty)";
    return;
  }

  label.textContent = "Stack:";

  for (var i = 0; i <= stackTop; i++) {
    var box = document.createElement("div");
    if (i === stackTop) {
      box.className = "s-item top";
    } else {
      box.className = "s-item";
    }

    box.textContent = stack[i];
    container.appendChild(box);
  }
}

async function startDFS() {
  if (busy) return;

  var startVal = document.getElementById("startNode").value.trim();

  if (startVal === "") {
    showMsg("Please enter a start node!", "err");
    return;
  }

  var start = Number(startVal);

  if (
    !Number.isInteger(start) ||
    start < 0 ||
    start >= NODE_LIM ||
    !nodes[start].exists
  ) {
    showMsg("Start node not valid!", "err");
    return;
  }

  for (let i = 0; i < NODE_LIM; i++) {
    if (nodes[i].exists) nodes[i].color = COLOR_DEFAULT;
  }

  busy = true;

  var traversalElement = document.getElementById("traversal");
  if (traversalElement) traversalElement.textContent = "";

  draw();

  var stack = new Int32Array(NODE_LIM);
  var visited = new Uint8Array(NODE_LIM);  //0=unvisited,1=visited
  var inStack = new Uint8Array(NODE_LIM);  //0=not in stack,1=in stack
  var stackTop = -1;

  stackTop++;
  stack[stackTop] = start;
  inStack[start] = 1;
  nodes[start].color = COLOR_INSTACK;

  drawStack(stack, stackTop);
  draw();
  await sleep(delay);
  showMsg("Pushed " + start);

  while (stackTop >= 0) {
    var u = stack[stackTop];
    stackTop--;

    if (visited[u] === 1) {
      drawStack(stack, stackTop);
      draw();
      showMsg("Node " + u + " already visited — skip.");
      await sleep(delay);
      continue;
    }

    visited[u] = 1;
    inStack[u] = 0;
    nodes[u].color = COLOR_ACTIVE;
    drawStack(stack, stackTop);
    draw();

    showMsg("Popped " + u + ". Visiting its neighbours.");

    if (traversalElement) traversalElement.textContent += (traversalElement.textContent === "" ? "" : " to ") + u;

    await sleep(delay);

    for (var v = 0; v < NODE_LIM; v++) {
      if (adj_matrix[u][v] === 0 || visited[v] === 1 || inStack[v] === 1) continue;

      showMsg("Unvisited neighbour of node " + u + " found: " + v);
      stackTop++;
      stack[stackTop] = v;
      inStack[v] = 1;
      nodes[v].color = COLOR_INSTACK;

      drawStack(stack, stackTop);
      draw();
      await sleep(delay);
    }

    nodes[u].color = COLOR_VISITED;
    draw();
    await sleep(delay);
  }

  busy = false;
  showMsg("DFS Traversal completed successfully.", "ok");
}

draw();
