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
  if (busy) return;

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
  showMsg('Array is set ! Now click "Sort Array First"', 'ok');
}


function sortArray() {
  if (busy) return;

  if (arr.length === 0) {
    showMsg('Set an array first!', 'err');
    return;
  }

  busy = true;

  var n = arr.length;

  showMsg('Sorting array', 'ok');

  for (var i = 0; i < n - 1; i++) {
    for (var j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        var temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }

  clearColors();
  render();
  showMsg('Array sorted! Now enter a number to search.', 'ok');

  busy = false;
}

async function startSearch() {
  if (busy) {
    return;
  }

  if (arr.length === 0) {
    showMsg('Set an array first!', 'err');
    return;
  }

  var searchValue = document.getElementById('searchInput').value;

  if (searchValue === '') {
    showMsg('Please enter a number to search!', 'err');
    return;
  }

  var target = Number(searchValue);

  if (isNaN(target)) {
    showMsg('Enter a valid number!', 'err');
    return;
  }

  busy = true;

  var left = 0;
  var right = arr.length - 1;
  var found = false;

  showMsg('Searching for ' + target + ' using binary search...');

  while (left <= right) {

    var mid = Math.floor((left + right) / 2);

    //middle element 
    clearColors();
    colorArr[mid] = 'mid';
    render();
    showMsg('Checking middle element at index [' + mid + '] = ' + arr[mid]);
    await wait();

    if (arr[mid] === target) {

      // Found
      clearColors();
      colorArr[mid] = 'found';
      render();
      showMsg('FOUND! ' + target + ' is at index [' + mid + ']', 'ok');
      found = true;
      break;

    } else if (arr[mid] < target) {

      // Target is in the right half 
      clearColors();
      for (var i = left; i <= mid; i++) {
        colorArr[i] = 'eliminate';
      }
      render();
      showMsg(target + ' is greater than ' + arr[mid] + ', searching RIGHT half');
      await wait();
      left = mid + 1;

    } else {

      // Target is in the left half 
      clearColors();
      for (var i = mid; i <= right; i++) {
        colorArr[i] = 'eliminate';
      }
      render();
      showMsg(target + ' is smaller than ' + arr[mid] + ', searching LEFT half');
      await wait();
      right = mid - 1;

    }
  }

  if (!found) {
    clearColors();
    render();
    showMsg('NOT FOUND! ' + target + ' is not in the array.', 'err');
  }

  busy = false;
}