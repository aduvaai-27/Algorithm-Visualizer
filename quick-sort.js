// --------------------------------------
// ------- GLOBALS ----------------------
// --------------------------------------
const N = 100;
const delay = 2000;
var arr = new Int32Array(N);
var colorStatus = new Array(N).fill('');
var size = 0;
var busy = false;


// --------------------------------------
// ------- UTLILITY ---------------------
// --------------------------------------
function sleep(ms) {
	return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function showMsg(text, type) {
	var msg = document.getElementById('msg');
	msg.textContent = text;
	msg.className = 'msg ' + (type || '');
}


// --------------------------------------
// ------- DRAWING ----------------------
// --------------------------------------
function render() {
	var container = document.getElementById('arrayContainer');
	container.innerHTML = '';
	for (var i = 0; i < size; i++) {
		var cell = document.createElement('div');
		cell.className = 'cell';

		var box = document.createElement('div');
		box.className = 'box' + (colorStatus[i] ? ' ' + colorStatus[i] : '');
		box.textContent = arr[i];

		var label = document.createElement('div');
		label.className = 'idx';
		label.textContent = '[' + i + ']';

		cell.appendChild(box);
		cell.appendChild(label);
		container.appendChild(cell);
	}
}

// --------------------------------------
// ------- FUNCTIONALITY ----------------
// --------------------------------------
function loadArray() {
    if (busy) return;
    
    var input = document.getElementById('arrayInput').value;
	var temp = new Int32Array(N);
    var tokens = input.split(/[\s,]+/); // Split by comma or whitespace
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

async function partition(low, high) {
    var pivot = arr[low];
    var i = low + 1;
    var j = high;

    // Highlight pivot
    colorStatus[low] = 'pivot';
    render();
    showMsg('Selected pivot: ' + pivot);
    await sleep(delay);

    while (i <= j) {
        // Move i right while elements <= pivot
        while (i <= high && arr[i] <= pivot) {
            colorStatus[i] = 'active';
            render();
            showMsg('Scanning right: ' + arr[i] + ' <= pivot ' + pivot);
            await sleep(delay);
            colorStatus[i] = '';
            i++;
        }

        // Move j left while elements > pivot
        while (j >= low && arr[j] > pivot) {
            colorStatus[j] = 'active';
            render();
            showMsg('Scanning left: ' + arr[j] + ' > pivot ' + pivot);
            await sleep(delay);
            colorStatus[j] = '';
            j--;
        }

        if (i < j) {
            colorStatus[i] = 'moving';
            colorStatus[j] = 'moving';
            render();
            showMsg('Swapping ' + arr[i] + ' and ' + arr[j]);
            await sleep(delay);

            var temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;

            colorStatus[i] = '';
            colorStatus[j] = '';
            render();
            await sleep(delay);
        }
    }

    // Put pivot in correct position
    colorStatus[low] = 'moving';
    colorStatus[j] = 'moving';
    render();
    showMsg('Placing pivot at index ' + j);
    await sleep(delay);

    var temp = arr[low];
    arr[low] = arr[j];
    arr[j] = temp;

    colorStatus[low] = '';
    colorStatus[j] = '';
    render();
    await sleep(delay);

    return j;
}


async function quickSort(low, high) {
	if (low < high) {
		var pivot = await partition(low, high);
		colorStatus[pivot] = 'sorted';
		render();
		await sleep(delay);

		await quickSort(low, pivot - 1);
		await quickSort(pivot + 1, high);
	} 
	else if (low === high && low >= 0) {
		colorStatus[low] = 'sorted';
		render();
		await sleep(delay);
	}
}

async function startSort() {
	if (busy) return;
	if (size == 0) { 
		showMsg('Set an array first!', 'err'); 
		return; 
	}
	busy = true;

	colorStatus.fill('');
	render();
	showMsg('Starting Quick Sort - selecting pivots and partitioning!', 'ok');
	await sleep(delay);
	await quickSort(0, size - 1);

	// for (var k = 0; k < size; k++) status[k] = 'sorted';
	render();
	showMsg('Done! Array is sorted.', 'ok');
	busy = false;
}