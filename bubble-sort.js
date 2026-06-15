let arr = new Array(100);
var busy = false;

function sleep() {
  return new Promise(function(resolve) { setTimeout(resolve, 700); });
}

function showMsg(text, type) {
  var m = document.getElementById('msg');
  m.textContent = text;
  m.className = 'msg ' + (type || '');
}

function render(states) {
  var container = document.getElementById('arrayContainer');
  container.innerHTML = '';
  states = states || {};
  for (var i = 0; i < arr.length; i++) {
    var cell = document.createElement('div');
    cell.className = 'cell';
    var box = document.createElement('div');
    box.className = 'box' + (states[i] ? ' ' + states[i] : '');
    box.textContent = arr[i];
    var label = document.createElement('div');
    label.className = 'idx';
    label.textContent = '[' + i + ']';
    cell.appendChild(box);
    cell.appendChild(label);
    container.appendChild(cell);
  }
}

function setArray() {
  if (busy) return;
  var input = document.getElementById('arrayInput').value;
  if (!input) { showMsg('Please enter some numbers!', 'err'); return; }
  var parts = input.split(/[\s,]+/).map(Number).filter(function(n) { return !isNaN(n); });
  if (!parts.length) { showMsg('Enter valid numbers! e.g. 5,3,8,1', 'err'); return; }
  arr = parts;
  render();
  showMsg('Array set with ' + arr.length + ' elements!', 'ok');
}

async function startSort() {
  if (busy) return;
  if (!arr.length) { showMsg('Set an array first!', 'err'); return; }
  busy = true;
  var n = arr.length;
  var sortedSet = {};

  for (var i = 0; i < n - 1; i++) {
    var swapped = false;
    for (var j = 0; j < n - 1 - i; j++) {
      var s = Object.assign({}, sortedSet);
      s[j] = 'active';
      s[j + 1] = 'active';
      render(s);
      showMsg('Comparing [' + j + '] = ' + arr[j] + '  and  [' + (j + 1) + '] = ' + arr[j + 1]);
      await sleep();

      if (arr[j] > arr[j + 1]) {
        var s2 = Object.assign({}, sortedSet);
        s2[j] = 'moving';
        s2[j + 1] = 'moving';
        render(s2);
        showMsg(arr[j] + ' > ' + arr[j + 1] + '  →  Swapping');
        await sleep();

        var tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swapped = true;
      }
    }

    sortedSet[n - 1 - i] = 'sorted';
    render(Object.assign({}, sortedSet));
    await sleep();

    if (!swapped) break; 
  }

  var final = {};
  for (var k = 0; k < n; k++) final[k] = 'sorted';
  render(final);
  showMsg('Done! Array is sorted.', 'ok');
  busy = false;
}