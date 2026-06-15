//   enqueue  →  queue[++rear] = val;  size++
//   dequeue  →  return queue[front++];  size--
//   front    →  return queue[front]
//   empty    →  size == 0

let queue = new Array(100);
let front = 0;
let rear = -1;
let size = 0;

function delay(ms) {
  return new Promise(function (res) { setTimeout(res, ms); });
}



function msg(text, type) {
  if (type === undefined) type = '';
  var t = document.getElementById('msg');
  t.textContent = text;
  t.className = 'msg ' + type;
}


function render(highlightIndex, highlightClass) {
  var container = document.getElementById('arrayContainer');
  var html = '';

  for (var i = front; i <= rear; i++) {
    var extraClass = (i === highlightIndex) ? ' ' + highlightClass : '';
    var label = '';
    if (i === front && i === rear) {
      label = 'front & rear';
    } else if (i === front) {
      label = 'front';
    } else if (i === rear) {
      label = 'rear';
    } else {
      label = '';
    }

    html += `
      <div class="cell">
        <div class="box${extraClass}">${queue[i]}</div>
        <div class="idx">${label}</div>
      </div>
    `;
  }

  if (size === 0) {
    html = '<div class="empty-msg">Empty</div>';
  }

  container.innerHTML = html;
}

function getVal() {
  return document.getElementById('valInput').value.trim();
}

// ── ENQUEUE ───────────────────────────────────────────────────

function doEnqueue() {
  var valStr = getVal();
  if (valStr === '') { msg('Please enter a value to enqueue.', 'err'); 
    return; 

  }

  var val = Number(valStr);
  if (isNaN(val)) { 
    msg('Value must be a number.', 'err'); 
    return; 
  }

  queue[++rear] = val;                           
  size++;                                        

  render(rear, 'found');                        
  msg('Done!  Enqueued ' + val + ' at rear.', 'ok');
}

// ── DEQUEUE ───────────────────────────────────────────────────
async function doDequeue() {
  if (size === 0) {
    msg('Queue is empty', 'err');
    return;
  }

  render(front, 'active');
  msg('Removing ' + queue[front] + ' from front…', '');

  await delay(600);

  var removed = queue[front++];                  
  size--;                                        

  render();
  msg('Done! Dequeued ' + removed + ' from front.', 'ok');
}

// ── FRONT (peek) ──────────────────────────────────────────────
function doFront() {
  if (size === 0) {
    msg('Queue is empty—no front element.', 'err');
    return;
  }

  render(front, 'found');                        
  msg('Front element is ' + queue[front] + '.', 'ok');
}

// ── ISEMPTY ───────────────────────────────────────────────────

function doIsEmpty() {
  if (size === 0) {
    msg('isEmpty() → true', 'ok');
  } else {
    msg('isEmpty() → false', 'ok');
  }
  
}