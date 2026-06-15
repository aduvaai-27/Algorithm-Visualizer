var arr = [];
var colorArr = [];
var busy = false;

function wait() {
  return new Promise(function(resolve) {
    setTimeout(resolve, 2000);
  });
}

function showMsg(text, type) {
  var m = document.getElementById('msg');
  m.textContent = text;
  m.className = 'msg ' + (type || '');
}


function clearColors() {
  for (var i = 0; i < colorArr.length; i++) {
    colorArr[i] = '';
  }
}


function render() {
  var container = document.getElementById('arrayContainer');
  container.innerHTML = '';
  for (var i = 0; i < arr.length; i++) {
    container.innerHTML +=
      '<div class="cell">' +
        '<div class="box ' + colorArr[i] + '">' + arr[i] + '</div>' +
        '<div class="idx">[' + i + ']</div>' +
      '</div>';
  }
}


function setArray() {
  if (busy) {
    return;
  }

  var input = document.getElementById('arrayInput').value;

  if (input === '') {
    showMsg('Please enter some numbers!', 'err');
    return;
  }

  var parts = input.split(/[\s,]+/);


  arr = [];
  colorArr = [];

  for (var i = 0; i < parts.length; i++) {
    var num = Number(parts[i]);
    if (!isNaN(num)) {
      arr.push(num);
      colorArr.push('');
    }
  }

  if (arr.length === 0) {
    showMsg('Enter valid numbers!', 'err');
    return;
  }

  render();
  showMsg('Array set with ' + arr.length + ' elements!', 'ok');
}


async function startSort() {
  if (busy) {
    return;
  }

  if (arr.length === 0) {
    showMsg('Set an array first!', 'err');
    return;
  }

  busy = true;
  var n = arr.length;

  for (var i = 1; i < n; i++) {
    var key = arr[i];  // the element we are going to insert
    var j = i - 1;     // start comparing from the element just before key

    clearColors();
    colorArr[i] = 'min';
    render();
    showMsg('Pass ' + i + ': Current key = ' + key + ' at [' + i + ']');
    await wait();

    // Shift elements greater than key one position to the right
    while (j >= 0 && arr[j] > key) {

      //the comparison key vs arr[j]
      clearColors();
      colorArr[i] = 'min';
      colorArr[j] = 'active';
      render();
      showMsg('Comparing key ' + key + ' with [' + j + '] = ' + arr[j]);
      await wait();

      clearColors();
      colorArr[j] = 'moving';
      colorArr[j + 1] = 'moving';
      render();
      showMsg('Shifting ' + arr[j] + ' to the right');
      await wait();

      // Actually move the element one spot to the right
      arr[j + 1] = arr[j];
      j--;
    }

    // Step 3: Show the element where we stopped (arr[j] <= key, no shift needed)
    if (j >= 0) {
      clearColors();
      colorArr[j] = 'active';
      colorArr[i] = 'min';
      render();
      showMsg('arr[' + j + '] = ' + arr[j] + ' <= key ' + key + ', inserting here');
      await wait();
    }

    // Step 4: Place key in its correct position
    arr[j + 1] = key;

    // Mark all elements from 0 to i as sorted
    clearColors();
    for (var k = 0; k <= i; k++) {
      colorArr[k] = 'sorted';
    }
    render();
    showMsg('Inserted ' + key + ' at position [' + (j + 1) + ']');
    await wait();
  }

  // Mark every element as sorted 
  for (var k = 0; k < n; k++) {
    colorArr[k] = 'sorted';
  }
  render();
  showMsg('Done! Array is sorted.', 'ok');

  busy = false;
}