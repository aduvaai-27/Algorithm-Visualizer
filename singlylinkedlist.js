let head = null;
let busy = false;

function makeNode(value) {
    let node = {
        data: value,  
        next: null    
    };
    return node;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function showMsg(text, type) {
    let box = document.getElementById('msg');
    box.textContent = text;
    box.className = 'msg ' + (type || '');
}

function render(highlight, color) {
    let container = document.getElementById('listContainer');
    container.innerHTML = '';

    if (head === null) {
        container.innerHTML = '<div class="empty-msg">List is empty. Insert a node!</div>';
        return;
    }

    let temp = head;
    let pos  = 1;

    while (temp !== null) {
        let group = document.createElement('div'); group.className = 'node-group';

        let nodeBox = document.createElement('div'); nodeBox.className = 'node-box';

        let label = document.createElement('div'); label.className = 'node-label';
        if (temp === head) label.textContent = 'HEAD';
        nodeBox.appendChild(label);

        let node = document.createElement('div');  node.className = 'node';
        if (temp === highlight) node.className += ' ' + color;

        let dataDiv = document.createElement('div'); dataDiv.className = 'node-data';
        dataDiv.textContent = temp.data;

        let nextDiv = document.createElement('div'); nextDiv.className = 'node-next';
        nextDiv.textContent = (temp.next !== null) ? 'next' : 'NULL';

        node.appendChild(dataDiv);
        node.appendChild(nextDiv);
        nodeBox.appendChild(node);

        let posLabel = document.createElement('div');
        posLabel.className = 'node-index';
        posLabel.textContent = '[' + pos + ']';
        nodeBox.appendChild(posLabel);

        group.appendChild(nodeBox);

        if (temp.next !== null) {
            let arrow = document.createElement('div');
            arrow.className = 'arrow';
            arrow.textContent = '→';
            group.appendChild(arrow);
        }

        container.appendChild(group);

        temp = temp.next; // temp = temp->next
        pos++;
    }

    let a = document.createElement('div');
    a.className = 'arrow';
    a.textContent = '→';

    let n = document.createElement('div');
    n.className = 'null-box';
    n.textContent = 'NULL';

    container.appendChild(a);
    container.appendChild(n);
}

async function insertFirst() {
    if (busy) return;

    let value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }

    busy = true;
    showMsg('Step 1: Make a new node with value ' + value);
    await sleep(600);

    let newNode = makeNode(value); // new Node(value)

    showMsg('Step 2: newNode->next = head   (wire it to old first node)');
    newNode.next = head;           // newNode->next = head
    await sleep(600);

    showMsg('Step 3: head = newNode   (head now points to new node)');
    head = newNode;                // head = newNode

    render(newNode, 'found');
    showMsg('Done! ' + value + ' is now at the front.', 'ok');
    busy = false;
}


async function insertLast() {
    if (busy) return;

    let value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }

    busy = true;
    let newNode = makeNode(value);
    showMsg('New node created: ' + value);
    await sleep(600);

    if (head === null) {
        head = newNode;
        render(newNode, 'found');
        showMsg('List was empty. ' + value + ' is the first node!', 'ok');
        busy = false;
        return;
    }

    let temp = head;                         // Node* temp = head;
    while (temp.next !== null) {             // while(temp->next != NULL)
        render(temp, 'active');
        showMsg('Visiting ' + temp.data + '... not the last, keep going');
        await sleep(600);
        temp = temp.next;                    // temp = temp->next
    }

    temp.next = newNode;                     // temp->next = newNode

    render(newNode, 'found');
    showMsg('Done! ' + value + ' added at the end.', 'ok');
    busy = false;
}

async function insertAfter() {
    if (busy) return;

    let value = Number(document.getElementById('valInput').value);
    let key   = Number(document.getElementById('keyInput').value);

    if (document.getElementById('valInput').value === '') { showMsg('Please enter a Value!', 'err'); return; }
    if (document.getElementById('keyInput').value === '') { showMsg('Please enter an After Key!', 'err'); return; }

    busy = true;
    showMsg('Searching for node with value ' + key + '...');
    await sleep(400);

    let temp = head;                                      // Node* temp = head;
    while (temp !== null && temp.data !== key) {          // while(temp != NULL && temp->data != key)
        render(temp, 'active');
        showMsg('Checking ' + temp.data + ' ... not ' + key);
        await sleep(500);
        temp = temp.next;                                 // temp = temp->next
    }

    if (temp === null) {                                  // if(temp == NULL)
        render();
        showMsg(key + ' not found in the list!', 'err');
        busy = false;
        return;
    }

    render(temp, 'found');
    showMsg('Found ' + key + '! Now linking new node...');
    await sleep(700);

    let newNode    = makeNode(value);   // new Node(value)
    newNode.next   = temp.next;         // newNode->next = temp->next
    temp.next      = newNode;           // temp->next = newNode

    render(newNode, 'moving');
    showMsg('Done! ' + value + ' inserted after ' + key, 'ok');
    busy = false;
}

async function deleteFirst() {
    if (busy) return;
    busy = true;

    if (head === null) {                 
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    let val = head.data;
    render(head, 'deleting');
    showMsg('Removing first node (value: ' + val + ')...');
    await sleep(700);

    head = head.next; // head = head->next

    render();
    showMsg('Done! Deleted ' + val + ' from the front.', 'ok');
    busy = false;
}

async function deleteLast() {
    if (busy) return;
    busy = true;

    if (head === null) {
        showMsg('List is empty!', 'err');
        busy = false;
        return;
    }

    if (head.next === null) {                // if(head->next == NULL)
        let val = head.data;
        render(head, 'deleting');
        showMsg('Only one node. Deleting ' + val);
        await sleep(700);
        head = null;
        render();
        showMsg('Done! Deleted ' + val, 'ok');
        busy = false;
        return;
    }

    let temp = head;
    while (temp.next.next !== null) {       // while(temp->next->next != NULL)
        render(temp, 'active');
        showMsg('Visiting ' + temp.data + '... not second-last yet');
        await sleep(600);
        temp = temp.next;                    // temp = temp->next
    }

    let val = temp.next.data;
    render(temp.next, 'deleting');
    showMsg('Found last node: ' + val + '. Deleting...');
    await sleep(700);

    temp.next = null;                        // temp->next = NULL

    render();
    showMsg('Done! Deleted ' + val + ' from the end.', 'ok');
    busy = false;
}

async function deleteAtPosition() {
    if (busy) return;

    let pos = Number(document.getElementById('posInput').value);
    if (document.getElementById('posInput').value === '') {
        showMsg('Please enter a Position!', 'err');
        return;
    }

    busy = true;

    if (head === null) { showMsg('List is empty!', 'err'); busy = false; return; }

    let len = 0;
    let c = head;
    while (c !== null) { len++; c = c.next; }

    if (pos < 1 || pos > len) {
        showMsg('Position must be between 1 and ' + len, 'err');
        busy = false;
        return;
    }

    if (pos === 1) {
        let val = head.data;
        render(head, 'deleting');
        showMsg('Deleting node at position 1 (value: ' + val + ')');
        await sleep(700);
        head = head.next;
        render();
        showMsg('Done! Deleted ' + val, 'ok');
        busy = false;
        return;
    }

    let temp1 = head;   // Node* temp1 = head  
    let temp2 = null;   // Node* temp2 = NULL 
    let cur   = 1;

    while (cur < pos) {
        render(temp1, 'active');
        showMsg('At position ' + cur + ', moving forward...');
        await sleep(500);
        temp2 = temp1;          // temp2 = temp1  
        temp1 = temp1.next;     // temp1 = temp1->next
        cur++;
    }

    render(temp1, 'deleting');
    showMsg('Found node at position ' + pos + ' (value: ' + temp1.data + '). Deleting...');
    await sleep(700);

    temp2.next = temp1.next;    // temp2->next = temp1->next  

    render();
    showMsg('Done! Deleted node at position ' + pos, 'ok');
    busy = false;
}

async function deleteByValue() {
    if (busy) return;

    let value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }

    busy = true;

    if (head === null) { showMsg('List is empty!', 'err'); busy = false; return; }

    if (head.data === value) {               // if(head->data == value)
        render(head, 'deleting');
        showMsg('Found ' + value + ' at head! Deleting...');
        await sleep(700);
        head = head.next;
        render();
        showMsg('Done! Deleted ' + value, 'ok');
        busy = false;
        return;
    }

    let temp = head;
    while (temp.next !== null && temp.next.data !== value) {  
        render(temp, 'active');
        showMsg('Checking ' + temp.next.data + '... not ' + value);
        await sleep(500);
        temp = temp.next;                                       // temp = temp->next
    }

    if (temp.next === null) {               // if(temp->next == NULL) → not found
        render();
        showMsg(value + ' not found in list!', 'err');
        busy = false;
        return;
    }

    let del = temp.next;                    // Node* del = temp->next
    render(del, 'deleting');
    showMsg('Found ' + value + '! Deleting...');
    await sleep(700);

    temp.next = del.next;                   // temp->next = del->next  (skip over del)

    render();
    showMsg('Done! Deleted ' + value, 'ok');
    busy = false;
}


async function searchValue() {
    if (busy) return;

    let value = Number(document.getElementById('valInput').value);
    if (document.getElementById('valInput').value === '') {
        showMsg('Please enter a Value!', 'err');
        return;
    }

    busy = true;

    if (head === null) { showMsg('List is empty!', 'err'); busy = false; return; }

    let temp     = head;   // Node* temp = head
    let position = 1;      // int position = 1

    while (temp !== null) {                  // while(temp != NULL)
        render(temp, 'active');
        showMsg('Checking position ' + position + ' → value = ' + temp.data);
        await sleep(600);

        if (temp.data === value) {           // if(temp->data == value)
            render(temp, 'found');
            showMsg('Found! ' + value + ' is at position ' + position, 'ok');
            busy = false;
            return;
        }

        temp = temp.next;                    // temp = temp->next
        position++;                        
    }

    render();
    showMsg(value + ' is NOT in the list!', 'err');
    busy = false;
}
