// ============================================
// DOUBLY LINKED LIST - WITH TAIL POINTER
// - insertFirst: O(1)
// - insertLast: O(1) with tail pointer
// - deleteFirst: O(1)
// - deleteLast: O(1) with tail pointer
// - insertBefore: O(n) - fixed and working
// - insertAfter: O(n)
// - deleteByValue: O(n)
// - deleteBefore: O(n)
// - deleteAfter: O(n)
// ============================================

// Head and Tail pointers
var head = null;
var tail = null;
const delay = 1000;
var busy = false;

// Store current timeout for cleanup
var currentTimeout = null;


// -------------------------------------------------
// MAKE A NEW NODE
// -------------------------------------------------
function makeNode(value) {
    return {
        data: value,
        prev: null,
        next: null
    };
}


// -------------------------------------------------
// WAIT (used for animation)
// -------------------------------------------------
function sleep(ms) {
    return new Promise(function(resolve) {
        currentTimeout = setTimeout(resolve, ms);
    });
}


// -------------------------------------------------
// SHOW a message on screen
// -------------------------------------------------
function showMsg(text, type) {
    var box = document.getElementById('msg');
    if (!box) return;
    box.textContent = text;
    box.className = 'msg ' + (type || '');
}


// -------------------------------------------------
// DRAW THE LIST on screen
// ONLY ONE node can be highlighted at a time
// -------------------------------------------------
function render(highlightNode, color) {
    var container = document.getElementById('listContainer');
    if (!container) return;
    container.innerHTML = '';

    if (head === null) {
        container.innerHTML = '<div class="empty-msg">List is empty. Insert a node!</div>';
        return;
    }

    // NULL box at the very start
    var startNull = document.createElement('div');
    startNull.className = 'null-box';
    startNull.textContent = 'NULL';
    container.appendChild(startNull);

    // left arrow from NULL to head
    var startArrow = document.createElement('div');
    startArrow.className = 'arrow';
    startArrow.innerHTML = '→<br>←';
    container.appendChild(startArrow);

    // walk the list from head to end
    var temp = head;
    var pos = 1;

    while (temp !== null) {
        var group = document.createElement('div');
        group.className = 'node-group';

        var nodeBox = document.createElement('div');
        nodeBox.className = 'node-box';

        // HEAD label above first node
        var label = document.createElement('div');
        label.className = 'node-label';
        if (temp === head) label.textContent = 'HEAD';
        if (temp === tail && temp !== head) label.textContent = 'TAIL';
        nodeBox.appendChild(label);

        // the node box: PREV | DATA | NEXT
        var node = document.createElement('div');
        node.className = 'node';
        
        // Apply highlight ONLY if this is the specific node being highlighted
        if (highlightNode !== undefined && highlightNode !== null && temp === highlightNode && color) {
            node.className += ' ' + color;
        }

        // left: PREV pointer text
        var prevDiv = document.createElement('div');
        prevDiv.className = 'node-prev';
        prevDiv.textContent = (temp.prev !== null) ? 'prev' : 'NULL';

        // middle: DATA
        var dataDiv = document.createElement('div');
        dataDiv.className = 'node-data';
        dataDiv.textContent = temp.data;

        // right: NEXT pointer text
        var nextDiv = document.createElement('div');
        nextDiv.className = 'node-next';
        nextDiv.textContent = (temp.next !== null) ? 'next' : 'NULL';

        node.appendChild(prevDiv);
        node.appendChild(dataDiv);
        node.appendChild(nextDiv);
        nodeBox.appendChild(node);

        // position label below
        var posLabel = document.createElement('div');
        posLabel.className = 'node-index';
        posLabel.textContent = '[' + pos + ']';
        nodeBox.appendChild(posLabel);

        group.appendChild(nodeBox);

        // double-headed arrow between nodes
        if (temp.next !== null) {
            var arrow = document.createElement('div');
            arrow.className = 'arrow';
            arrow.innerHTML = '→<br>←';
            group.appendChild(arrow);
        }

        container.appendChild(group);

        temp = temp.next;
        pos++;
    }

    // NULL at the very end
    var endArrow = document.createElement('div');
    endArrow.className = 'arrow';
    endArrow.innerHTML = '→<br>←';

    var endNull = document.createElement('div');
    endNull.className = 'null-box';
    endNull.textContent = 'NULL';

    container.appendChild(endArrow);
    container.appendChild(endNull);
}


// -------------------------------------------------
// CLEAR all colors (render with no highlights)
// -------------------------------------------------
function clearColors() {
    render();
}


// -------------------------------------------------
// INSERT FIRST - O(1) with head pointer
// -------------------------------------------------
async function insertFirst() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var valInput = document.getElementById('valInput');
    if (!valInput.value || valInput.value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }
    var value = Number(valInput.value);

    busy = true;
    showMsg('Inserting ' + value + ' at the beginning...');
    clearColors();
    await sleep(delay);

    var ptr = makeNode(value);
    
    if (head === null) {
        // Empty list
        head = ptr;
        tail = ptr;
    } else {
        ptr.next = head;
        head.prev = ptr;
        head = ptr;
    }

    showMsg('Done! ' + value + ' inserted at the front.', 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// INSERT LAST - O(1) with tail pointer
// -------------------------------------------------
async function insertLast() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var valInput = document.getElementById('valInput');
    if (!valInput.value || valInput.value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }
    var value = Number(valInput.value);

    busy = true;
    
    if (head === null) {
        head = makeNode(value);
        tail = head;
        showMsg('List was empty. ' + value + ' is the first node!', 'ok');
        clearColors();
        busy = false;
        return;
    }

    showMsg('Inserting ' + value + ' at the end using tail pointer...');
    clearColors();
    await sleep(delay);

    var ptr = makeNode(value);
    
    // Use tail pointer for O(1) insertion
    tail.next = ptr;
    ptr.prev = tail;
    tail = ptr;

    showMsg('Done! ' + value + ' added at the end.', 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// INSERT BEFORE a given key - FIXED AND WORKING
// -------------------------------------------------
async function insertBeforeNode() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var valInput = document.getElementById('valInput');
    var keyInput = document.getElementById('keyInput');

    if (!valInput.value || valInput.value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }
    if (!keyInput.value || keyInput.value === '') {
        showMsg('Please enter a Key!', 'err');
        return;
    }

    var value = Number(valInput.value);
    var key = Number(keyInput.value);

    busy = true;
    
    // Case: list is empty
    if (head === null) {
        showMsg('List is empty! Cannot insert before ' + key, 'err');
        busy = false;
        return;
    }

    // Case: key is at head - insert first
    if (head.data === key) {
        showMsg('Inserting ' + value + ' before ' + key + ' (at head)...');
        clearColors();
        await sleep(delay);
        
        var ptr = makeNode(value);
        ptr.next = head;
        head.prev = ptr;
        head = ptr;
        
        render(ptr, 'found');
        showMsg('Done! ' + value + ' inserted before ' + key, 'ok');
        await sleep(delay);
        clearColors();
        busy = false;
        return;
    }

    showMsg('Searching for node with value ' + key + '...');
    clearColors();
    await sleep(delay);

    var temp = head;
    var found = false;

    // Search for the key
    while (temp !== null) {
        render(temp, 'active');
        showMsg('Checking node with value: ' + temp.data);
        await sleep(delay);
        
        if (temp.data === key) {
            found = true;
            break;
        }
        temp = temp.next;
    }

    if (!found || temp === null) {
        showMsg(key + ' not found in the list!', 'err');
        clearColors();
        busy = false;
        return;
    }

    render(temp, 'found');
    showMsg('Found ' + key + '! Inserting ' + value + ' before it...');
    await sleep(delay);

    // Create new node and insert before temp
    var ptr = makeNode(value);
    
    ptr.next = temp;
    ptr.prev = temp.prev;
    
    if (temp.prev !== null) {
        temp.prev.next = ptr;
    }
    temp.prev = ptr;

    render(ptr, 'found');
    showMsg('Done! ' + value + ' inserted before ' + key, 'ok');
    await sleep(delay);
    clearColors();
    busy = false;
}


// -------------------------------------------------
// INSERT AFTER a given key
// -------------------------------------------------
async function insertAfter() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var valInput = document.getElementById('valInput');
    var keyInput = document.getElementById('keyInput');

    if (!valInput.value || valInput.value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }
    if (!keyInput.value || keyInput.value === '') {
        showMsg('Please enter a Key!', 'err');
        return;
    }

    var value = Number(valInput.value);
    var key = Number(keyInput.value);

    busy = true;
    
    if (head === null) {
        showMsg('List is empty! Cannot insert after ' + key, 'err');
        busy = false;
        return;
    }

    showMsg('Searching for node with value ' + key + '...');
    clearColors();
    await sleep(delay);

    var temp = head;
    var found = false;

    while (temp !== null) {
        render(temp, 'active');
        showMsg('Checking node with value: ' + temp.data);
        await sleep(delay);
        
        if (temp.data === key) {
            found = true;
            break;
        }
        temp = temp.next;
    }

    if (!found || temp === null) {
        showMsg(key + ' not found in the list!', 'err');
        clearColors();
        busy = false;
        return;
    }

    render(temp, 'found');
    showMsg('Found ' + key + '! Inserting ' + value + ' after it...');
    await sleep(delay);

    var ptr = makeNode(value);
    
    ptr.next = temp.next;
    ptr.prev = temp;
    
    if (temp.next !== null) {
        temp.next.prev = ptr;
    } else {
        // Inserting after tail, update tail pointer
        tail = ptr;
    }
    temp.next = ptr;

    showMsg('Done! ' + value + ' inserted after ' + key, 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// DELETE FIRST - O(1) with head pointer
// -------------------------------------------------
async function deleteFirst() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    busy = true;

    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    var val = head.data;
    render(head, 'deleting');
    showMsg('Removing first node (value: ' + val + ')...');
    await sleep(delay);

    if (head === tail) {
        // Only one node
        head = null;
        tail = null;
    } else {
        head = head.next;
        head.prev = null;
    }

    showMsg('Done! Deleted ' + val + ' from the front.', 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// DELETE LAST - O(1) with tail pointer
// -------------------------------------------------
async function deleteLast() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    busy = true;

    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    if (head === tail) {
        // Only one node
        var val = head.data;
        render(head, 'deleting');
        showMsg('Only one node. Deleting ' + val);
        await sleep(delay);
        head = null;
        tail = null;
        showMsg('Done! Deleted ' + val, 'ok');
        clearColors();
        busy = false;
        return;
    }

    // Use tail pointer for O(1) deletion
    var val = tail.data;
    render(tail, 'deleting');
    showMsg('Removing last node (value: ' + val + ')...');
    await sleep(delay);

    tail = tail.prev;
    tail.next = null;

    showMsg('Done! Deleted ' + val + ' from the end.', 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// DELETE BY VALUE
// -------------------------------------------------
async function deleteByValue() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var valInput = document.getElementById('valInput');
    if (!valInput.value || valInput.value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }
    var value = Number(valInput.value);

    busy = true;
    
    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    showMsg('Searching for ' + value + '...');
    clearColors();
    await sleep(delay);

    var temp = head;
    var found = false;

    while (temp !== null) {
        render(temp, 'active');
        showMsg('Checking node with value: ' + temp.data);
        await sleep(delay);
        
        if (temp.data === value) {
            found = true;
            break;
        }
        temp = temp.next;
    }

    if (!found || temp === null) {
        showMsg(value + ' not found in the list!', 'err');
        clearColors();
        busy = false;
        return;
    }

    render(temp, 'deleting');
    showMsg('Found ' + value + '! Deleting...');
    await sleep(delay);

    // Handle deletion
    if (temp === head && temp === tail) {
        // Only one node
        head = null;
        tail = null;
    } else if (temp === head) {
        // Delete head
        head = head.next;
        head.prev = null;
    } else if (temp === tail) {
        // Delete tail
        tail = tail.prev;
        tail.next = null;
    } else {
        // Delete middle node
        temp.prev.next = temp.next;
        temp.next.prev = temp.prev;
    }

    showMsg('Done! Deleted ' + value, 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// DELETE BEFORE a given key
// -------------------------------------------------
async function deleteBefore() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var keyInput = document.getElementById('keyInput');
    if (!keyInput.value || keyInput.value === '') {
        showMsg('Please enter a Key!', 'err');
        return;
    }
    var key = Number(keyInput.value);

    busy = true;
    
    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    showMsg('Searching for node with value ' + key + '...');
    clearColors();
    await sleep(delay);

    var temp = head;
    var found = false;

    while (temp !== null) {
        render(temp, 'active');
        showMsg('Checking node with value: ' + temp.data);
        await sleep(delay);
        
        if (temp.data === key) {
            found = true;
            break;
        }
        temp = temp.next;
    }

    if (!found || temp === null) {
        showMsg(key + ' not found in the list!', 'err');
        clearColors();
        busy = false;
        return;
    }

    if (temp.prev === null) {
        showMsg('No node before ' + key + ' (it is the first node)!', 'err');
        clearColors();
        busy = false;
        return;
    }

    var del = temp.prev;
    render(del, 'deleting');
    showMsg('Deleting node ' + del.data + ' (before ' + key + ')...');
    await sleep(delay);

    // Handle deletion of node before key
    if (del === head && del === tail) {
        // Only one node (shouldn't happen here since temp has prev)
        head = null;
        tail = null;
    } else if (del === head) {
        // Delete head
        head = temp;
        head.prev = null;
    } else if (del === tail) {
        // Delete tail (update tail)
        tail = tail.prev;
        tail.next = null;
    } else {
        // Delete middle node
        del.prev.next = temp;
        temp.prev = del.prev;
    }

    showMsg('Done! Deleted ' + del.data + ' (before ' + key + ')', 'ok');
    clearColors();
    busy = false;
}


// -------------------------------------------------
// DELETE AFTER a given key
// -------------------------------------------------
async function deleteAfter() {
    if (busy) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    var keyInput = document.getElementById('keyInput');
    if (!keyInput.value || keyInput.value === '') {
        showMsg('Please enter a Key!', 'err');
        return;
    }
    var key = Number(keyInput.value);

    busy = true;
    
    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    showMsg('Searching for node with value ' + key + '...');
    clearColors();
    await sleep(delay);

    var temp = head;
    var found = false;

    while (temp !== null) {
        render(temp, 'active');
        showMsg('Checking node with value: ' + temp.data);
        await sleep(delay);
        
        if (temp.data === key) {
            found = true;
            break;
        }
        temp = temp.next;
    }

    if (!found || temp === null) {
        showMsg(key + ' not found in the list!', 'err');
        clearColors();
        busy = false;
        return;
    }

    if (temp.next === null) {
        showMsg('No node after ' + key + ' (it is the last node)!', 'err');
        clearColors();
        busy = false;
        return;
    }

    var del = temp.next;
    render(del, 'deleting');
    showMsg('Deleting node ' + del.data + ' (after ' + key + ')...');
    await sleep(delay);

    // Handle deletion of node after key
    if (del === tail) {
        // Delete tail
        tail = temp;
        tail.next = null;
    } else {
        // Delete middle node
        temp.next = del.next;
        del.next.prev = temp;
    }

    showMsg('Done! Deleted ' + del.data + ' (after ' + key + ')', 'ok');
    clearColors();
    busy = false;
}