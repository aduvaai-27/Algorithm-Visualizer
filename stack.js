//   Stack
//   int stack[100];
//   int top = -1;
//
//   Push  →  stack[++top] = val
//   Pop   →  return stack[top--]
//   Top  →  return stack[top]
//   IsEmpty →  return (top == -1)

let TOP = -1;
let N = 100;
let stack = new Int32Array(N); 

function msg(text, type) {
	if (type === undefined) type = '';
	var el = document.getElementById('msg');
	el.textContent = text;
	el.className = 'msg ' + type;
}

// Renders the stack vertically: top of screen = top of stack
function render(highlights) {
	if (highlights === undefined) highlights = {};

	var container = document.getElementById('arrayContainer');
	container.innerHTML = '';

	// Draw from top (last element) down to index 0
	for (var i = TOP; i >= 0; i--) {
		var cell = document.createElement('div');
		cell.className = 'cell';

		var box = document.createElement('div');
		box.className = 'box ' + (highlights[i] ? highlights[i] : '');
		box.textContent = stack[i];

		var label = document.createElement('div');
		label.className = 'idx';
		label.textContent = '[' + i + (i === TOP ? ']←top' : ']');

		cell.appendChild(box);
		cell.appendChild(label);
		container.appendChild(cell);
	}
	
	if (TOP === -1) {
		var empty = document.createElement('div');
		empty.className = 'empty-msg';
		empty.textContent = '(empty)';
		container.appendChild(empty);
	}

	document.getElementById('valInput').value = '';
}

// inputs part
function getVal() {
  	return document.getElementById('valInput').value.trim();
}

// PUSH 
function Push() {
	var valStr = getVal();
	if (valStr === '') { 
		msg('Please enter a number to push.', 'err'); 
		return;
	}

	var val = Number(valStr);
	if (!Number.isInteger(val)) {
		msg('Value must be a number.', 'err');
		return;
	}

	if (TOP === N - 1) {
		msg('Stack overflow.', 'err');
		return;
	}

	TOP++;
	stack[TOP] = val;

	var highlight = {};
	highlight[TOP] = 'found';

	render(highlight);
	msg('Done!  Pushed ' + val + ' onto the stack.  Size = ' + (TOP + 1), 'ok');
}

// POP 
function Pop() {
    if (TOP == -1) {
		msg('Stack underflow — nothing to pop.', 'err');
		return;
    }

    var highlight = {};
    highlight[TOP] = 'active'; // red highlight - element being removed
    render(highlight);

    var removed = stack[TOP];
	TOP--;
    msg('Done!  Popped ' + removed + '.  Size = ' + TOP + 1, 'ok');
    render();
}

// TOP
function Top() {
	if (TOP == -1) {
		msg('Stack is empty — no top element.', 'err');
		return;
	}

	var highlight = {};
	highlight[TOP] = 'found'; // green highlight
	render(highlight);
	msg('Top element is ' + stack[TOP] + ' at index [' + TOP + '].', 'ok');
}

// ISEMPTY
function IsEmpty() {
	if (TOP == -1) {
		render();
		msg('isEmpty() → true   (stack is empty)', 'ok');
	} 
	else {
		var highlight = {};
		for (var i = 0; i <= TOP; i++) highlight[i] = 'moving';  // blue highlight - all elements
		render(highlight);
		msg('isEmpty() → false   (' + (TOP + 1) + ' element(s) on the stack)', 'ok');
	}
}