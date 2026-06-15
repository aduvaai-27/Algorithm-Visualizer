let root = null;     
let busy = false;    

let COLOR_DEFAULT  = '#FAFAFF';
let COLOR_ACTIVE   = '#f0ad4e'; // currently visiting
let COLOR_FOUND    = '#28a745'; //found / inserted
let COLOR_DELETING = '#dc3545'; //deleting
let COLOR_BORDER   = '#aaaaaa';

let nodePositions = [];

function makeNode(value) {
    return { data: value, left: null, right: null, color: COLOR_DEFAULT };
}

function showMsg(text, type) {
    var box = document.getElementById('msg');
    box.textContent = text;
    box.className = 'msg ' + (type || '');
}


function sleep(ms) {
    return new Promise(function(done) { setTimeout(done, ms); });
}

function resetColors(node) {
    if (node === null) return;
    node.color = COLOR_DEFAULT;
    resetColors(node.left);
    resetColors(node.right);
}

function draw() {
    var canvas = document.getElementById('treeCanvas');
    var ctx    = canvas.getContext('2d');

    var depth = getDepth(root);
    var width  = Math.max(700, Math.pow(2, depth) * 70);
    var height = Math.max(200, depth * 90 + 60);

    canvas.width  = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    nodePositions = [];

    if (root === null) return;
    calcPositions(root, 0, width, 60);
    drawEdges(ctx, root);
    drawNodes(ctx, root);
}

function calcPositions(node, xMin, xMax, y) {
    if (node === null) return;

    var x = (xMin + xMax) / 2;  
    nodePositions.push({ node: node, x: x, y: y });

    calcPositions(node.left,  xMin, x,    y + 80);  
    calcPositions(node.right, x,    xMax, y + 80);  
}


function drawEdges(ctx, node) {
    if (node === null) return;

    var parentPos = getPos(node);

    if (node.left !== null) {
        var leftPos = getPos(node.left);
        ctx.beginPath();
        ctx.moveTo(parentPos.x, parentPos.y);
        ctx.lineTo(leftPos.x,   leftPos.y);
        ctx.strokeStyle = '#888';
        ctx.lineWidth   = 2;
        ctx.stroke();
        drawEdges(ctx, node.left);
    }

    if (node.right !== null) {
        var rightPos = getPos(node.right);
        ctx.beginPath();
        ctx.moveTo(parentPos.x,  parentPos.y);
        ctx.lineTo(rightPos.x,   rightPos.y);
        ctx.strokeStyle = '#888';
        ctx.lineWidth   = 2;
        ctx.stroke();
        drawEdges(ctx, node.right);
    }
}


function drawNodes(ctx, node) {
    if (node === null) return;

    var pos = getPos(node);
    var r   = 28; 

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, 2 * Math.PI);
    ctx.fillStyle   = node.color;
    ctx.strokeStyle = node.color === COLOR_DEFAULT ? COLOR_BORDER : darken(node.color);
    ctx.lineWidth   = 2;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle  = node.color === COLOR_DEFAULT ? '#1C1C1C' : '#ffffff';
    ctx.font       = 'bold 16px Arial';
    ctx.textAlign  = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.data, pos.x, pos.y);

    drawNodes(ctx, node.left);
    drawNodes(ctx, node.right);
}

function getPos(node) {
    for (var i = 0; i < nodePositions.length; i++) {
        if (nodePositions[i].node === node) return nodePositions[i];
    }
    return { x: 0, y: 0 };
}


function getDepth(node) {
    if (node === null) return 0;
    var l = getDepth(node.left);
    var r = getDepth(node.right);
    return 1 + Math.max(l, r);
}

function darken(hex) {
    var r = parseInt(hex.slice(1,3), 16);
    var g = parseInt(hex.slice(3,5), 16);
    var b = parseInt(hex.slice(5,7), 16);
    return 'rgb(' + Math.max(0,r-40) + ',' + Math.max(0,g-40) + ',' + Math.max(0,b-40) + ')';
}


async function insertNode() {
    if (busy) return;

    var value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err'); return;
    }

    busy = true;
    document.getElementById('traversal').textContent = '';
    resetColors(root);

    showMsg('Inserting ' + value + '...');
    root = await insertHelper(root, value);

    draw();
    showMsg(value + ' inserted!', 'ok');
    await sleep(1000);
    resetColors(root);
    draw();
    busy = false;
}


async function insertHelper(node, value) {
    if (node === null) {
        var newNode = makeNode(value);
        newNode.color = COLOR_FOUND;  
        return newNode;
    }

    node.color = COLOR_ACTIVE;
    draw();
    await sleep(600);

    if (value < node.data) {
        showMsg(value + ' < ' + node.data + '  →  go LEFT');
        node.left  = await insertHelper(node.left, value);
    } else if (value > node.data) {
        showMsg(value + ' > ' + node.data + '  →  go RIGHT');
        node.right = await insertHelper(node.right, value);
    } else {
        showMsg(value + ' already exists in the tree!', 'err');
    }

    node.color = COLOR_DEFAULT;
    return node;
}


async function searchNode() {
    if (busy) return;

    var value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err'); return;
    }

    if (root === null) { showMsg('Tree is empty!', 'err'); return; }

    busy = true;
    document.getElementById('traversal').textContent = '';
    resetColors(root);
    draw();

    showMsg('Searching for ' + value + '...');
    var found = await searchHelper(root, value);

    if (found) {
        draw();
        showMsg('Found ' + value + '!', 'ok');
    } else {
        draw();
        showMsg(value + ' not found in tree!', 'err');
    }

    await sleep(1200);
    resetColors(root);
    draw();
    busy = false;
}

async function searchHelper(node, value) {
    if (node === null) return false;

    node.color = COLOR_ACTIVE;
    draw();
    await sleep(600);

    if (node.data === value) {
        node.color = COLOR_FOUND;
        showMsg('Found ' + value + ' here!');
        draw();
        return true;
    }

    node.color = COLOR_DEFAULT;

    if (value < node.data) { 
        showMsg(value + ' < ' + node.data + '  →  go LEFT');
        return await searchHelper(node.left, value);
    } else {
        showMsg(value + ' > ' + node.data + '  →  go RIGHT');
        return await searchHelper(node.right, value);
    }
}


async function deleteNode() {
    if (busy) return;

    var value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err'); return;
    }

    if (root === null) { showMsg('Tree is empty!', 'err'); return; }

    busy = true;
    document.getElementById('traversal').textContent = '';
    resetColors(root);
    draw();

    showMsg('Deleting ' + value + '...');
    var result = await deleteHelper(root, value);
    root = result.node;

    if (result.deleted) {
        draw();
        showMsg(value + ' deleted!', 'ok');
    } else {
        draw();
        showMsg(value + ' not found!', 'err');
    }

    await sleep(1000);
    resetColors(root);
    draw();
    busy = false;
}

async function deleteHelper(node, value) {
    if (node === null) return { node: null, deleted: false };

    node.color = COLOR_ACTIVE;
    draw();
    await sleep(600);

    if (value < node.data) {
        showMsg(value + ' < ' + node.data + '  →  go LEFT');
        node.color = COLOR_DEFAULT;
        var res = await deleteHelper(node.left, value);
        node.left = res.node;
        return { node: node, deleted: res.deleted };

    } else if (value > node.data) {
        showMsg(value + ' > ' + node.data + '  →  go RIGHT');
        node.color = COLOR_DEFAULT;
        var res = await deleteHelper(node.right, value);
        node.right = res.node;
        return { node: node, deleted: res.deleted };

    } else {
        node.color = COLOR_DELETING;
        draw();
        await sleep(700);

        if (node.left === null) {
            showMsg('No left child → replace with right child');
            await sleep(600);
            return { node: node.right, deleted: true };
        }

        if (node.right === null) {
            showMsg('No right child → replace with left child');
            await sleep(600);
            return { node: node.left, deleted: true };
        }

        showMsg('Two children → finding inorder successor (min of right subtree)...');
        await sleep(700);

        var succ = findMin(node.right);       
        succ.color = COLOR_FOUND;
        draw();
        showMsg('Inorder successor = ' + succ.data + '  →  copy value, then delete successor');
        await sleep(800);

        node.data  = succ.data;             
        node.color = COLOR_DEFAULT;

        var res = await deleteHelper(node.right, succ.data);
        node.right = res.node;
        return { node: node, deleted: true };
    }
}

function findMin(node) {
    while (node.left !== null) node = node.left;
    return node;
}

async function inorder() {
    if (busy) return;
    if (root === null) { showMsg('Tree is empty!', 'err'); return; }

    busy = true;
    resetColors(root);
    document.getElementById('traversal').textContent = '';
    showMsg('Inorder Traversal: Left → Root → Right');

    var result = [];
    await inorderHelper(root, result);

    document.getElementById('traversal').textContent = 'Inorder: [ ' + result.join('  →  ') + ' ]';
    showMsg('Inorder done! (sorted order)', 'ok');
    await sleep(1500);
    resetColors(root);
    draw();
    busy = false;
}

async function inorderHelper(node, result) {
    if (node === null) return;
    await inorderHelper(node.left, result); 

    node.color = COLOR_FOUND;
    draw();
    result.push(node.data);
    document.getElementById('traversal').textContent = 'Inorder: [ ' + result.join('  →  ') + ' ]';
    await sleep(600);

    await inorderHelper(node.right, result); 
}

async function preorder() {
    if (busy) return;
    if (root === null) { showMsg('Tree is empty!', 'err'); return; }

    busy = true;
    resetColors(root);
    document.getElementById('traversal').textContent = '';
    showMsg('Preorder Traversal: Root → Left → Right');

    var result = [];
    await preorderHelper(root, result);

    document.getElementById('traversal').textContent = 'Preorder: [ ' + result.join('  →  ') + ' ]';
    showMsg('Preorder done!', 'ok');
    await sleep(1500);
    resetColors(root);
    draw();
    busy = false;
}

async function preorderHelper(node, result) {
    if (node === null) return;

    node.color = COLOR_FOUND;
    draw();
    result.push(node.data);
    document.getElementById('traversal').textContent = 'Preorder: [ ' + result.join('  →  ') + ' ]';
    await sleep(600);

    await preorderHelper(node.left,  result);  
    await preorderHelper(node.right, result);  
}

async function postorder() {
    if (busy) return;
    if (root === null) { showMsg('Tree is empty!', 'err'); return; }

    busy = true;
    resetColors(root);
    document.getElementById('traversal').textContent = '';
    showMsg('Postorder Traversal: Left → Right → Root');

    var result = [];
    await postorderHelper(root, result);

    document.getElementById('traversal').textContent = 'Postorder: [ ' + result.join('  →  ') + ' ]';
    showMsg('Postorder done!', 'ok');
    await sleep(1500);
    resetColors(root);
    draw();
    busy = false;
}

async function postorderHelper(node, result) {
    if (node === null) return;
    await postorderHelper(node.left,  result);  
    await postorderHelper(node.right, result); 

    node.color = COLOR_FOUND;
    draw();
    result.push(node.data);
    document.getElementById('traversal').textContent = 'Postorder: [ ' + result.join('  →  ') + ' ]';
    await sleep(600);
}

draw(); //for empty canva at start
