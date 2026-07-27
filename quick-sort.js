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


// --------------------------------------
// ------- ALGORITHM (per images) -------
// --------------------------------------

// Image 1: Reduction Step - QUICK(A, N, BEG, END, LOC)
async function quick(beg, end) {
    var left = beg;
    var right = end;
    var loc = beg;

    colorStatus[loc] = 'pivot';
    render();
    showMsg('Step 1: Initialize LEFT=' + left + ', RIGHT=' + right + ', LOC=' + loc + ' (value ' + arr[loc] + ')');
    await sleep(delay);

    while (true) {
        // Step 2: Scan from RIGHT to LEFT
        while (loc !== right && arr[loc] <= arr[right]) {
            colorStatus[right] = 'active';
            render();
            showMsg('Scanning from right: A[' + right + ']=' + arr[right] + ' >= A[LOC]=' + arr[loc]);
            await sleep(delay);
            colorStatus[right] = '';
            right--;
        }

        if (loc === right) {
            colorStatus[loc] = 'sorted';
            render();
            showMsg('LOC = RIGHT (' + loc + '). Return.');
            await sleep(delay);
            return loc;
        }

        if (arr[loc] > arr[right]) {
            colorStatus[loc] = 'moving';
            colorStatus[right] = 'moving';
            render();
            showMsg('Swap A[LOC]=' + arr[loc] + ' and A[RIGHT]=' + arr[right]);
            await sleep(delay);

            var t1 = arr[loc];
            arr[loc] = arr[right];
            arr[right] = t1;

            colorStatus[loc] = '';
            colorStatus[right] = '';
            loc = right;
            colorStatus[loc] = 'pivot';
            render();
            showMsg('Set LOC := RIGHT (' + loc + ')');
            await sleep(delay);
        }

        // Step 3: Scan from LEFT to RIGHT
        while (left !== loc && arr[left] <= arr[loc]) {
            colorStatus[left] = 'active';
            render();
            showMsg('Scanning from left: A[' + left + ']=' + arr[left] + ' <= A[LOC]=' + arr[loc]);
            await sleep(delay);
            colorStatus[left] = '';
            left++;
        }

        if (loc === left) {
            colorStatus[loc] = 'sorted';
            render();
            showMsg('LOC = LEFT (' + loc + '). Return.');
            await sleep(delay);
            return loc;
        }

        if (arr[left] > arr[loc]) {
            colorStatus[left] = 'moving';
            colorStatus[loc] = 'moving';
            render();
            showMsg('Swap A[LEFT]=' + arr[left] + ' and A[LOC]=' + arr[loc]);
            await sleep(delay);

            var t2 = arr[left];
            arr[left] = arr[loc];
            arr[loc] = t2;

            colorStatus[left] = '';
            colorStatus[loc] = '';
            loc = left;
            colorStatus[loc] = 'pivot';
            render();
            showMsg('Set LOC := LEFT (' + loc + ')');
            await sleep(delay);
        }
        // Step 3(c)(iii): Go to Step 2 (loop continues)
    }
}

// Image 2: Algorithm 6.6 - QUICKSORT(A, N), stack-based
async function quickSort(beg, end) {
    var LOWER = [];
    var UPPER = [];
    var TOP = -1; // TOP := NULL  (represented as -1, empty stack)

    // Step 2: If N > 1 (i.e. more than one element in this range)
    if (end > beg) {
        TOP++;
        LOWER[TOP] = beg;
        UPPER[TOP] = end;
    } else if (beg === end) {
        colorStatus[beg] = 'sorted';
        render();
        await sleep(delay);
    }

    // Step 3: Repeat Steps 4 to 7 while TOP != NULL
    while (TOP !== -1) {
        // Step 4: Pop sublist from stacks
        var BEG = LOWER[TOP];
        var END = UPPER[TOP];
        TOP--;

        // Step 5: Call QUICK(A, N, BEG, END, LOC)
        var LOC = await quick(BEG, END);

        // Step 6: Push LEFT sublist if it has >= 2 elements
        if (BEG < LOC - 1) {
            TOP++;
            LOWER[TOP] = BEG;
            UPPER[TOP] = LOC - 1;
        } else if (BEG === LOC - 1) {
            colorStatus[BEG] = 'sorted';
            render();
            await sleep(delay);
        }

        // Step 7: Push RIGHT sublist if it has >= 2 elements
        if (LOC + 1 < END) {
            TOP++;
            LOWER[TOP] = LOC + 1;
            UPPER[TOP] = END;
        } else if (LOC + 1 === END) {
            colorStatus[END] = 'sorted';
            render();
            await sleep(delay);
        }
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
	showMsg('Starting Quick Sort — stack-based reduction (QUICK) partitioning!', 'ok');
	await sleep(delay);

	await quickSort(0, size - 1);

	render();
	showMsg('Done! Array is sorted.', 'ok');
	busy = false;
}
