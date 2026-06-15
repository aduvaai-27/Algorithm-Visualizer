
let arr = new Array(100);     
var busy = false;  

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }


function showMsg(text, type) {
    var msgDiv = document.getElementById('msg');
    msgDiv.textContent = text;
    msgDiv.className = 'msg ' + (type || '');
}

function render(highlightIndex, highlightClass) {
    var container = document.getElementById('arrayContainer');
    container.innerHTML = '';
    
    for (var i = 0; i < arr.length; i++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        
        var box = document.createElement('div');
        box.className = 'box';
        if (highlightIndex === i) {
            box.className += ' ' + highlightClass;
        }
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
    if (input === '') {
        showMsg('Please enter some numbers!', 'err');
        return;
    }
    var parts = input.split(/[\s,]+/);
    var numbers = [];
    for (var i = 0; i < parts.length; i++) {
        var text = parts[i].trim();  
        var num = Number(text); 
        if (!isNaN(num)) {
            numbers.push(num);
        }
    }
    if (numbers.length === 0) {
        showMsg('Please enter valid numbers! Example: 5,3,8,1', 'err');
        return;
    }
    arr = numbers;
    render();
    showMsg('Array set with ' + numbers.length + ' element(s)!', 'ok');
}


async function Insert() {
    if (busy) return;
//input taking
    var valStr = document.getElementById('valInput').value;
    var idxStr = document.getElementById('idxInput').value;
    if (valStr === '') {
        showMsg('Please enter a value!', 'err');
        return;
    }
    if (idxStr === '') {
        showMsg('Please enter an index!', 'err');
        return;
    }
    var val = Number(valStr);
    var idx = Number(idxStr);
    
    if (isNaN(val)) {
        showMsg('Value must be a number!', 'err');
        return;
    }
    if (isNaN(idx)) {
        showMsg('Index must be a number!', 'err');
        return;
    }
    if (idx < 0 || idx > arr.length) {
        showMsg('Index must be between 0 and ' + arr.length, 'err');
        return;
    }

    busy = true;
    showMsg(`Inserting ${val} at index ${idx} ...`);
    arr.push(0);
    
 // shift elements to the right
    for (let i = arr.length - 1; i > idx; i--) {
        arr[i] = arr[i - 1];
        render(i, 'moving');
        render(i - 1, 'active');
        showMsg(`Moving ${arr[i - 1]} from [${i - 1}] → [${i}]`);
        await sleep(600);
    }

    arr[idx] = val;
    render(idx, 'found');
    showMsg(`Done! Inserted ${val} at index [${idx}].`, 'ok');
    busy = false;
}


async function Delete() {
    if (busy) return;
    
    var idxStr = document.getElementById('idxInput').value;
    
    if (idxStr === '') {
        showMsg('Please enter an index!', 'err');
        return;
    }
    
    var idx = Number(idxStr);
    
    if (isNaN(idx)) {
        showMsg('Index must be a number!', 'err');
        return;
    }
    
    if (arr.length === 0) {
        showMsg('Array is empty!', 'err');
        return;
    }
    
    if (idx < 0 || idx >= arr.length) {
        showMsg('Index must be between 0 and ' + (arr.length - 1), 'err');
        return;
    }

    busy = true;
    var removed = arr[idx];
    showMsg('Deleting ' + removed + ' from index ' + idx + '...');
    
    render(idx, 'active');
    await sleep(600);
    
    for (var i = idx; i < arr.length - 1; i++) {
        arr[i] = arr[i + 1];
        showMsg('Shifting ' + arr[i + 1] + ' from [' + (i + 1) + '] → [' + i + ']');
        render(i, 'moving');
        await sleep(400);
        render(i + 1, 'active');
        await sleep(200);
    }
    
    arr.pop();
    render();
    showMsg('Done! Deleted ' + removed + ' from index ' + idx, 'ok');
    
    busy = false;
}

async function Search() {
    if (busy) return;
    
    var valStr = document.getElementById('valInput').value;
    if (valStr === '') {showMsg('Please enter a value to search!', 'err');return;}
    var val = Number(valStr);
    if (isNaN(val)) {showMsg('Value must be a number!', 'err');return;}
    if (arr.length === 0) {showMsg('Array is empty!', 'err');return;}
    
    busy = true;
    var foundAt = -1;
    
    for (var i = 0; i < arr.length; i++) {
        render(i, 'active');
        showMsg('Checking index ' + i + '... value = ' + arr[i]);
        await sleep(600);
        
        if (arr[i] === val) {
            foundAt = i;
            render(i, 'found');
            showMsg('Found! ' + val + ' is at index ' + i, 'ok');
            await sleep(500);
            break;
        }
    }
    
    if (foundAt === -1) {
        render();
        showMsg('Not found! ' + val + ' is not in the array.', 'err');
    }
    
    busy = false;
}

async function Update() {
    if (busy) return;
    
    var valStr = document.getElementById('valInput').value;
    var idxStr = document.getElementById('idxInput').value;
    if (valStr === '') {showMsg('Please enter a value!', 'err');return;}
    if (idxStr === '') {showMsg('Please enter an index!', 'err');return;}
    var val = Number(valStr);
    var idx = Number(idxStr);
    if (isNaN(val)) {showMsg('Value must be a number!', 'err');return;}
    if (isNaN(idx)) {showMsg('Index must be a number!', 'err');return;}
    if (idx < 0 || idx >= arr.length) {showMsg('Index must be between 0 and ' + (arr.length - 1), 'err');return;}
    busy = true;
    var oldVal = arr[idx];
    render(idx, 'active');
    showMsg('Index ' + idx + ' currently has value ' + oldVal);
    await sleep(700);
    arr[idx] = val;
    render(idx, 'found');
    showMsg('Done! Updated index ' + idx + ' from ' + oldVal + ' to ' + val, 'ok');
    busy = false;
}