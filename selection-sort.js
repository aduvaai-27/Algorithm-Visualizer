const N = 5;
var arr = new Int32Array(N);
var size = 0;
var busy = false;
var delay = 2000;

function sleep(t) {
  	return new Promise(function(resolve) { setTimeout(resolve, t); });
}

function showMsg(text, type) {
	var m = document.getElementById('msg');
	m.textContent = text;
	m.className = 'msg ' + (type === undefined ? '' : type);
}

function render(states) {
	var container = document.getElementById('arrayContainer');
	container.innerHTML = '';
	states = (states === undefined ? {} : states);

	for (let i = 0; i < size; i++) {
		var cell = document.createElement('div');
		cell.className = 'cell';

		var box = document.createElement('div');
		box.className = 'box' + (states[i] ? (' ' + states[i]) : '');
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
	var temp = new Int32Array(N);
    var tokens = input.split(/[\s,]+/); // Split by comma or whitespace strings
    var currentSize = 0;

    for (var i = 0; i < tokens.length; i++) {        
        if (tokens[i] === "") continue;

        var num = Number(tokens[i]);
        if (!Number.isInteger(num)) {
            showMsg('Enter valid integers!', 'err'); 
            return;
        }

        if (currentSize >= N) { // Overflow 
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
    render();
    showMsg('Array set with ' + size + ' elements!', 'ok');
}


// Selection Sort:
// Find the minimum element in the unsorted region, then swap it into its correct position.
// Repeat for each position from left to right.
// Time: O(n²) | Space: O(1)
async function startSort() {
    if (busy) return;

    if (size == 0) { 
        showMsg('Set an array first!', 'err'); 
        return;
    }

    busy = true;

    var states = new Array(size).fill('');

    for (var i = 0; i < size - 1; i++) {
        var minIdx = i;
        states[minIdx] = 'min';

        for (let j = i + 1; j < size; j++) {
            states[j] = 'active';
            render(states);
            await sleep(delay);

            if (arr[j] < arr[minIdx]) {
                showMsg('New minimum value found at index : ' + j);
                
                states[minIdx] = '';
                
                minIdx = j;
                states[minIdx] = 'min';
                
                render(states); 
                await sleep(delay);
            } 
			else states[j] = '';
        }

        if (i !== minIdx) {
            states[i] = 'moving';
            states[minIdx] = 'moving';
            render(states);
            
            showMsg('Swapping position ' + i + ' and ' + minIdx);
            await sleep(delay);

            let temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;

            states[i] = '';
            states[minIdx] = '';
        }
        
        showMsg('[' + i + '] is now in its correct position.');
        states[i] = 'sorted';
        render(states);
        await sleep(delay);
    }

    states[size - 1] = 'sorted';
    render(states);
    showMsg('Array is now sorted', 'ok');
    await sleep(delay);
    
    busy = false;
}