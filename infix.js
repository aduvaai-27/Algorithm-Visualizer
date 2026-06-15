var stack = []; 
var output = []; 
var postfix = ""; 
var busy = false;


function precedence(op) {
  if (op === "^") return 3;
  if (op === "*" || op === "/") return 2;
  if (op === "+" || op === "-") return 1;
  return 0;
}


function isOperand(c) {
  if (c >= "0" && c <= "9") {
    return true;
  } else {
    return false;
  }
}

function isOperator(c) {
  if (c === "+" || c === "-" || c === "*" || c === "/" || c === "^") {
    return true;
  } else {
    return false;
  }
}


function showMsg(text, type) {
  var box = document.getElementById("msg");
  box.textContent = text;
  box.className = "msg " + (type || "");
}

function sleep(ms) {
  return new Promise(function (done) {
    setTimeout(done, ms);
  });
}


function drawStack(highlightTop) {
  var w = document.getElementById("stackDisplay");

  if (stack.length === 0) {
    w.innerHTML = "<div>Empty</div>";
    return;
  }

  w.innerHTML = "";

  for (var i = 0; i < stack.length; i++) {
    if (highlightTop && i === stack.length - 1) {
      w.innerHTML += '<div class="token top">' + stack[i] + "</div>";
    } else {
      w.innerHTML += '<div class="token">' + stack[i] + "</div>";
    }
  }
}

function drawOutput(highlightLast) {
  var w = document.getElementById("outputDisplay");

  w.innerHTML = "";

  if (output.length === 0) {
    w.innerHTML = '<div class="empty-msg">Empty</div>';
    return;
  }

  for (var i = 0; i < output.length; i++) {
    if (highlightLast && i === output.length - 1) {
      w.innerHTML += '<div class="token active">' + output[i] + "</div>";
    } else {
      w.innerHTML += '<div class="token out">' + output[i] + "</div>";
    }
  }
}

// ==================================================
// INFIX TO POSTFIX 
// ==================================================
async function startConversion() {
  if (busy) return;

  var expr = document.getElementById("exprInput").value.trim();

  if (expr === "") {
    showMsg("Please enter an expression", "err");
    return;
  }

  for (var i = 0; i < expr.length; i++) {
  var c = expr[i];
  if ((c >= "a" && c <= "z") || (c >= "A" && c <= "Z")) {
    showMsg("Only digits allowed", "err");
    return;
  }
}

  busy = true;

  // reset
  stack = [];
  output = [];
  postfix = "";

  document.getElementById("outputTitle").textContent = "Output (Postfix)";
  document.getElementById("phasePostfix").textContent = "";

  drawStack(false);
  drawOutput(false);

  // ---------------- main loop ----------------
  for (var i = 0; i < expr.length; i++) {
    var sym = expr[i];

    if (sym === " ") continue;

    
    if (isOperand(sym)) {
      output.push(sym);
      showMsg(sym + " → output");
      drawOutput(true);
    }

    else if (sym === "(") {
      stack.push(sym);
      showMsg("( → push stack");
      drawStack(true);
    }

    else if (sym === ")") {
      while (stack.length > 0) {
        var top = stack[stack.length - 1];

        if (top === "(") {
          break;
        }

        output.push(stack.pop());
      }

      stack.pop(); 

      showMsg(") → pop until (");
      drawStack(true);
      drawOutput(true);
    }


    else if (isOperator(sym)) {
      while (stack.length > 0) {
        var top = stack[stack.length - 1];
        if (precedence(top) < precedence(sym)) {
          break;
        }
        var t=stack.pop();
        drawStack(true);
        drawOutput(true);
        await sleep(1000);

        output.push(t);
        drawOutput(true);
        await sleep(1000);
      }

      stack.push(sym);

      showMsg(sym + " → stack");
      drawStack(true);
    
    }

    await sleep(1000);
  }

  while (stack.length > 0) {
    output.push(stack.pop());
    drawOutput(true);
    await sleep(1000);
  }

  postfix = output.join("");

  drawStack(false);
  drawOutput(false);

  showMsg("Postfix = " + postfix, "ok");

  busy = false;
}


async function startEvaluation() {
  if (busy) return;

  if (postfix === "") {
    showMsg("Convert to postfix first.");
    return;
  }

  busy = true;

  stack = [];
  var elPostfix = document.getElementById("phasePostfix");
  var ans = document.getElementById("ans");


  elPostfix.textContent = "Postfix: " + postfix;
  ans.textContent = "";

  drawStack(true);
  await sleep(1000);

  for (var i = 0; i < postfix.length; i++) {
    var sym = postfix[i];

    if (sym >= "0" && sym <= "9") {
  stack.push(Number(sym));
  showMsg(sym + " → push");
  drawStack(true);
  await sleep(1000);
}

    else if (isOperator(sym)) {
      var op2 = stack.pop();
      var op1 = stack.pop();

      showMsg('pop op2=' + op2 + ", op1=" + op1);
      drawStack(true);
      await sleep(1000);

      var result;
      if (sym === "+") result = op1 + op2;
      else if (sym === "-") result = op1 - op2;
      else if (sym === "*") result = op1 * op2;
      else if (sym === "/") result = op1 / op2;
      else if (sym === "^") result = Math.pow(op1, op2);

      stack.push(result);
      showMsg(op1 + " " + sym + " " + op2 + " = " + result + " → push");
      drawStack(true);
      await sleep(1000);
    }
  }

  var answer = stack[stack.length - 1];
  ans.textContent = "Answer = " + answer;
  showMsg("", "ok");
  drawStack(true);
  busy = false;
}