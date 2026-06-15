var stack  = [];
var output = [];
var postfix = "";
var prefix = "";
var busy   = false;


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


async function startConversion(expr) {
  stack  = [];
  output = [];
  postfix = "";

  document.getElementById("outputTitle").textContent = "Output (Postfix)";

  drawStack(false);
  drawOutput(false);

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
        var t = stack.pop();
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

  return postfix;
}


function drawRow(id, str) {
  var w = document.getElementById(id);
  w.innerHTML = "";
  for (var i = 0; i < str.length; i++) {
    w.innerHTML += '<div class="token">' + str[i] + "</div>";
  }
}


// PREFIX CONVERSION

async function startPrefixConversion() {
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

  busy   = true;
  prefix = "";

  document.getElementById("phasePostfix").textContent = "";
  document.getElementById("ans").textContent  = "";
  document.getElementById("space1").innerHTML = "";

  drawStack(false);
  drawOutput(false);

  // Show original
  showMsg("Original expression");
  drawRow("space1", expr);
  await sleep(1000);

  // Reverse
  showMsg("Reversing...");
  var rev = expr.split("").reverse().join("");
  drawRow("space1", rev);
  await sleep(1000);

  // Swap ( <--> )
  showMsg("Swapping ( <-> )");
  var chars = rev.split("");

  for (var i = 0; i < chars.length; i++) {
    var w = document.getElementById("space1");
    w.innerHTML = "";
    for (var j = 0; j < chars.length; j++) {
      if (j === i) {
        w.innerHTML += '<div class="token active">' + chars[j] + "</div>";
      } else {
        w.innerHTML += '<div class="token">' + chars[j] + "</div>";
      }
    }
    await sleep(2000);

    if (chars[i] === "(") {
      chars[i] = ")";
    } else if (chars[i] === ")") {
      chars[i] = "(";
    }

 
    w.innerHTML = "";
    for (var j = 0; j < chars.length; j++) {
      if (j === i && (rev[i] === "(" || rev[i] === ")")) {
        w.innerHTML += '<div class="token swapped">' + chars[j] + "</div>";
      } else {
        w.innerHTML += '<div class="token">' + chars[j] + "</div>";
      }
    }
    await sleep(600);
  }

  drawRow("space1", chars.join(""));
  await sleep(1000);

  showMsg("Infix → Postfix on modified expression...");
  var modified= chars.join("");
  var postfixResult = await startConversion(modified);

  showMsg("Reversing postfix result → PREFIX");

  prefix = postfixResult.split("").reverse().join("");
  drawRow("space1", prefix);

  document.getElementById("phasePostfix").textContent = "Prefix = " + prefix;
  showMsg("Prefix = " + prefix, "ok");

  busy = false;
}


async function startPrefixEvaluation() {
  if (busy) return;

  if (prefix === "") {
    showMsg("Convert to prefix first.");
    return;
  }

  busy = true;

  stack = [];

  document.getElementById("phasePostfix").textContent = "Prefix: " + prefix;
  document.getElementById("ans").textContent          = "";

  drawStack(false);
  drawOutput(false);

  await sleep(1000);

  // Read RIGHT to LEFT
  for (var i = prefix.length - 1; i >= 0; i--) {
    var sym = prefix[i];

    if (isOperand(sym)) {
      stack.push(Number(sym));
      showMsg(sym + " → push");
      drawStack(true);
      await sleep(1000);
    }

    else if (isOperator(sym)) {
      var a = stack.pop();
      var b = stack.pop();

      showMsg("pop a=" + a + ", b=" + b);
      drawStack(true);
      await sleep(1000);

      var result;
      if (sym === "+") result = a + b;
      else if (sym === "-") result = a - b;
      else if (sym === "*") result = a * b;
      else if (sym === "/") result = a / b;
      else if (sym === "^") result = Math.pow(a, b);

      stack.push(result);
      showMsg(a + " " + sym + " " + b + " = " + result + " → push");
      drawStack(true);
      await sleep(1000);
    }
  }

  var answer = stack[stack.length - 1];
  document.getElementById("ans").textContent = "Answer = " + answer;
  showMsg("", "ok");
  drawStack(true);
  busy = false;
}