// ----------------------------------
// ----- GLOBAL VARIABLES -----------
// ----------------------------------
var busy = false;
const delay = 2000;
const N = 100;
var arr  = new Int32Array(N);
var colorStatus = new Array(N).fill('');
var size = 0;


// ----------------------------------
// ----- UTILITIES ------------------
// ----------------------------------
function sleep(t) {
    return new Promise(function(resolve) { setTimeout(resolve, t); });
}

function showMsg(text, type) {
    var m = document.getElementById('msg');
    if (!m) return;
    m.textContent = text;
    m.className = 'msg ' + (type === undefined ? '' : type);
}

function setPhase(text) {
    var p = document.getElementById('phase');
    if (p) p.textContent = text;
}

// ----------------------------------------------
// -------- Drawing / Rendering -----------------
// ----------------------------------------------
function renderArray(a, heapSize, colors) {
    var container = document.getElementById('arrayContainer');
    if (!container) return;
    container.innerHTML = '';
    colors = (colors === undefined ? {} : colors);

    for (var i = 0; i < size; i++) {
        var cell = document.createElement('div');
        cell.className = 'cell';

        var box = document.createElement('div');
        var cls = 'box';
        if (colors[i]) cls += ' ' + colors[i];
        else if (i >= heapSize) cls += ' sorted'; // Elements past the current heapSize are marked sorted

        box.className = cls;
        box.textContent = arr[i];

        var label = document.createElement('div');
        label.className   = 'idx';
        label.textContent = '[' + i + ']';

        cell.appendChild(box);
        cell.appendChild(label);
        container.appendChild(cell);
    }
}

function drawTree(a, heapSize, colors) {
    var canvas = document.getElementById('heapCanvas');
    if (!canvas) return;
    var ctx    = canvas.getContext('2d');

    if (heapSize === 0) { canvas.width = 0; canvas.height = 0; return; }

    var depth = Math.floor(Math.log2(heapSize)) + 1;
    var W = Math.max(600, Math.pow(2, depth) * 55);
    var H = depth * 90 + 50;
    canvas.width  = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    drawNode(ctx, a, heapSize, (colors || {}), 0, 0, W, 45);
}

function drawNode(ctx, a, heapSize, colors, i, xMin, xMax, y) {
    if (i >= heapSize) return;

    var x = (xMin + xMax) / 2;
    var r = 24;
    var left  = 2 * i + 1;
    var right = 2 * i + 2;

    if (left < heapSize) {
        var lx = (xMin + x) / 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, y + 80);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.5; ctx.stroke();
        drawNode(ctx, a, heapSize, colors, left,  xMin, x,    y + 80);
    }
    if (right < heapSize) {
        var rx = (x + xMax) / 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(rx, y + 80);
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1.5; ctx.stroke();
        drawNode(ctx, a, heapSize, colors, right, x,    xMax, y + 80);
    }

    var fillMap = { root: '#e74c3c', active: '#f0ad4e', moving: '#197fd2', sorted: '#28a745' };
    var fill   = fillMap[colors[i]] || '#FAFAFF';
    var stroke = colors[i] ? '#555' : '#aaa';
    var text   = colors[i] ? '#fff' : '#1C1C1C';

    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = text; ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(arr[i], x, y);

    ctx.fillStyle = '#555'; ctx.font = '11px Arial';
    ctx.fillText('[' + i + ']', x, y + r + 10);
}

function render(currentHeapSize, customStatus) { 
    var hSize = (currentHeapSize === undefined) ? size : currentHeapSize;
    var colors = (customStatus === undefined) ? colorStatus : customStatus;
    renderArray(arr, hSize, colors);
    drawTree(arr, hSize, colors);
}



// ----------------------------------------------------
// ---------- Heapify Logics --------------------------
// ----------------------------------------------------
async function maxHeapify(i, heapBounds) {
    var limit = (heapBounds === undefined) ? size : heapBounds;
    var left = 2 * i + 1, right = 2 * i + 2, largest = i;

    if (left < limit && arr[left] > arr[largest]) largest = left;
    if (right < limit && arr[right] > arr[largest]) largest = right;

    colorStatus.fill('');
    colorStatus[i] = 'root';
    if (left < limit) colorStatus[left]  = 'active';
    if (right < limit) colorStatus[right] = 'active';
    render(limit, colorStatus);
    showMsg('heapify [' + i + ']:  left=[' + left + ']  right=[' + right + ']  →  largest=[' + largest + ']');
    await sleep(delay);

    if (largest !== i) {
        colorStatus.fill('');
        colorStatus[i] = 'moving';
        colorStatus[largest] = 'moving';
        render(limit, colorStatus);
        showMsg('Swap  [' + i + '] = ' + arr[i] + '  with  [' + largest + '] = ' + arr[largest]);
        await sleep(delay);

        var tmp = arr[i];
        arr[i] = arr[largest];
        arr[largest] = tmp;
        
        render(limit, colorStatus);
        await sleep(delay);

        await maxHeapify(largest, limit);
    }
}

async function minHeapify(i, heapBounds) {
    var limit = (heapBounds === undefined) ? size : heapBounds;
    var left = 2 * i + 1, right = 2 * i + 2, smallest = i;

    if (left  < limit && arr[left]  < arr[smallest]) smallest = left;
    if (right < limit && arr[right] < arr[smallest]) smallest = right;

    colorStatus.fill('');
    colorStatus[i] = 'root';
    if (left  < limit) colorStatus[left]  = 'active';
    if (right < limit) colorStatus[right] = 'active';
    render(limit, colorStatus);
    showMsg('heapify [' + i + ']:  left=[' + left + ']  right=[' + right + ']  →  smallest=[' + smallest + ']');
    await sleep(delay);

    if (smallest !== i) {
        colorStatus.fill('');
        colorStatus[i] = 'moving';
        colorStatus[smallest] = 'moving';
        render(limit, colorStatus);
        showMsg('Swap  [' + i + '] = ' + arr[i] + '  with  [' + smallest + '] = ' + arr[smallest]);
        await sleep(delay);

        var tmp = arr[i];
        arr[i] = arr[smallest];
        arr[smallest]  = tmp;

        render(limit, colorStatus);
        await sleep(delay);
        
        await minHeapify(smallest, limit);
    }
}


// ------------------------------------------------
// -------- Main Programs -------------------------
// ------------------------------------------------
function loadArray() {
    if (busy) return;

    var input = document.getElementById('arrayInput').value.trim();
    var tokens = input.split(/[\s,]+/); 
    var currentSize = 0;
    var temp = new Int32Array(N);

    for (var i = 0; i < tokens.length; i++) {
        if (tokens[i] === "") continue;

        var num = Number(tokens[i]);
        if (isNaN(num) || !Number.isInteger(num)) {
            showMsg('Enter valid integers!', 'err'); 
            return;
        }

        if (currentSize >= N) {
            showMsg('Array limit exceeded! Maximum ' + N + ' elements allowed.', 'err');
            return;
        }

        temp[currentSize] = num;
        currentSize++;
    }

    if (currentSize === 0) { 
        showMsg('Please enter some numbers!', 'err'); 
        return; 
    }

    size = currentSize;
    arr = temp;
    colorStatus.fill(''); // Clear previous execution frames
    render();
    showMsg('Array loaded! Click Max Heap Sort or Min Heap Sort.', 'ok');
}

async function runMaxHeap() {
    if (busy) return;
    if (size === 0) { 
        showMsg('Load an array first!', 'err'); 
        return; 
    }
    busy = true;

    var label = document.getElementById('canvasLabel');
    if (label) label.textContent = '';

    setPhase('Building Max Heap');
    render();
    await sleep(delay);

    for (var i = Math.floor(size / 2) - 1; i >= 0; i--) { // Phase 1: Build the Heap structure
        showMsg('Build heap: heapify at [' + i + ']');
        await maxHeapify(i, size);
    }

    render();
    showMsg('Max Heap built! Commencing extraction sort...', 'ok');
    await sleep(delay * 1.5);

    setPhase('Extracting Max Elements (Sorting)');
    
    for (var i = size - 1; i > 0; i--) { // Phase 2: Structural reduction down to sorted format
        colorStatus.fill('');
        colorStatus[0] = 'root';
        colorStatus[i] = 'moving';
        
        render(i, colorStatus); 
        showMsg('Swap root [0] = ' + arr[0] + '  with  last [' + i + '] = ' + arr[i]);
        await sleep(delay);

        var tmp = arr[0]; 
        arr[0] = arr[i]; 
        arr[i] = tmp;

        render(i, colorStatus);
        showMsg('[' + i + '] = ' + arr[i] + ' is locked in its sorted position!');
        await sleep(delay);
        await maxHeapify(0, i);
    }

    colorStatus.fill('');
    render(0, colorStatus);
    setPhase('Sorting Complete');
    showMsg('Done! Array sorted in ascending order.', 'ok');
    busy = false;
}