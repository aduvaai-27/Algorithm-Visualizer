let arr = new Array(100);
var busy = false;

// each block: { values: [...], state: 'split'|'merging'|'sorted', left, right }
var levels = [];

function sleep() {
  return new Promise(function(resolve) { setTimeout(resolve, 500); });
}

function showMsg(text, type) {
  var m = document.getElementById('msg');
  m.textContent = text;
  m.className = 'msg ' + (type || '');
}

function setArray() {
  if (busy) return;
  var input = document.getElementById('arrayInput').value;
  if (!input) { showMsg('Please enter some numbers!', 'err'); return; }
  var parts = input.split(/[\s,]+/).map(Number).filter(function(n) { return !isNaN(n); });
  if (!parts.length) { showMsg('Enter valid numbers! e.g. 5,3,8,1', 'err'); return; }
  arr = parts;
  levels = [];
  renderTree();
  renderTopArray(arr, {});
  showMsg('Array set with ' + arr.length + ' elements!', 'ok');
}

function renderTopArray(a, states) {
  var tree = document.getElementById('treeContainer');
  tree.innerHTML = '';
  states = states || {};

  var levelDiv = document.createElement('div');
  levelDiv.className = 'tree-level';

  var block = document.createElement('div');
  block.className = 'subarray-block';

  var cells = document.createElement('div');
  cells.className = 'subarray-cells';

  for (var i = 0; i < a.length; i++) {
    var cell = document.createElement('div');
    cell.className = 'cell';

    var box = document.createElement('div');
    box.className = 'box' + (states[i] ? ' ' + states[i] : '');
    box.textContent = a[i];

    var label = document.createElement('div');
    label.className = 'idx';
    label.textContent = '[' + i + ']';

    cell.appendChild(box);
    cell.appendChild(label);
    cells.appendChild(cell);
  }

  block.appendChild(cells);
  levelDiv.appendChild(block);
  tree.appendChild(levelDiv);
}

function renderTree() {
  var tree = document.getElementById('treeContainer');
  tree.innerHTML = '';

  for (var d = 0; d < levels.length; d++) {
    var levelDiv = document.createElement('div');
    levelDiv.className = 'tree-level';

    for (var b = 0; b < levels[d].length; b++) {
      var blk = levels[d][b];

      var block = document.createElement('div');
      block.className = 'subarray-block';

      var cells = document.createElement('div');
      cells.className = 'subarray-cells';

      for (var i = 0; i < blk.values.length; i++) {
        var cell = document.createElement('div');
        cell.className = 'cell';

        var box = document.createElement('div');
        var cls = 'box';
        if      (blk.state === 'merging') cls += ' moving';
        else if (blk.state === 'sorted')  cls += ' sorted';
        else if (blk.state === 'active')  cls += ' active';
        box.className   = cls;
        box.textContent = blk.values[i];

        var label = document.createElement('div');
        label.className   = 'idx';
        label.textContent = '[' + (blk.left + i) + ']';

        cell.appendChild(box);
        cell.appendChild(label);
        cells.appendChild(cell);
      }

      block.appendChild(cells);
      levelDiv.appendChild(block);
    }

    tree.appendChild(levelDiv);
  }
}

function findBlock(left, right) {
  for (var d = 0; d < levels.length; d++) {
    for (var b = 0; b < levels[d].length; b++) {
      if (levels[d][b].left === left && levels[d][b].right === right) {
        return levels[d][b];
      }
    }
  }
  return null;
}

function updateBlock(left, right, values, state) {
  var blk = findBlock(left, right);
  if (blk) {
    blk.values = values.slice();
    blk.state  = state;
  }
  renderTree();
}

async function buildSplitTree(a, left, right, depth) {
  while (levels.length <= depth) levels.push([]);

  var values = a.slice(left, right + 1);
  levels[depth].push({ values: values, state: 'split', left: left, right: right });

    renderTree();
    await sleep();

  if (left < right) {
    var mid = Math.floor((left + right) / 2);
     await Promise.all([
      buildSplitTree(a, left, mid, depth + 1),
      buildSplitTree(a, mid + 1, right, depth + 1)
    ]);
  }
}

async function merge(a, left, mid, right) {
  var leftArr  = a.slice(left, mid + 1);
  var rightArr = a.slice(mid + 1, right + 1);

  updateBlock(left,     mid,   leftArr,  'active');
  updateBlock(mid + 1,  right, rightArr, 'active');
  showMsg('Merging [' + left + '..' + mid + '] and [' + (mid+1) + '..' + right + ']');
  await sleep();

  var result = [];
  var i = 0, j = 0;

  while (i < leftArr.length && j < rightArr.length) {
    showMsg('Comparing ' + leftArr[i] + ' and ' + rightArr[j]);
    if (leftArr[i] <= rightArr[j]) {
      result.push(leftArr[i]); i++;
    } else {
      result.push(rightArr[j]); j++;
    }
    await sleep();
  }
  while (i < leftArr.length) { result.push(leftArr[i]); i++; }
  while (j < rightArr.length) { result.push(rightArr[j]); j++; }

  for (var k = 0; k < result.length; k++) {
    a[left + k] = result[k];
  }

  updateBlock(left, right, result, 'sorted');
  showMsg('[' + left + '..' + right + '] merged and sorted', 'ok');
  await sleep();
}

async function mergeSort(a, left, right) {
  if (left >= right) {
    updateBlock(left, right, [a[left]], 'sorted');
    await sleep();
    return;
  }

  var mid = Math.floor((left + right) / 2);

  updateBlock(left, right, a.slice(left, right + 1), 'active');
  showMsg('Splitting [' + left + '..' + right + '] at mid=' + mid);
  await sleep();

  await mergeSort(a, left,     mid);
  await mergeSort(a, mid + 1,  right);
  await merge(a, left, mid, right);
}

async function startSort() {
  if (busy) return;
  if (!arr.length) { showMsg('Set an array first!', 'err'); return; }
  busy = true;

  var a = arr.slice();
  levels = [];

  await buildSplitTree(a, 0, a.length - 1, 0);
  showMsg('Split tree built. Starting merge sort...', 'ok');
  await sleep();
  await mergeSort(a, 0, a.length - 1);

  showMsg('Done! Array is sorted.', 'ok');
  busy = false;
}