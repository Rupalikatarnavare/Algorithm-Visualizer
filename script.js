/* ================== DATA ================== */
/* ================== DATA ================== */
const originalArray = [1,4,2,7,6,2,4,5,9,4,2,8,7,2,2];
let array = [];
let steps = [];
let stepIndex = 0;
let speed = 300;
let currentAlgo = "bubble";

/* ================== DOM ================== */
const bars = document.getElementById("bars");
const arrayDiv = document.getElementById("array");
const log = document.getElementById("log");
const searchInput = document.getElementById("searchKey");

document.getElementById("speed").oninput = e => speed = +e.target.value;

/* ================== RENDER ================== */
function render(state = {}) {
  bars.innerHTML = "";
  arrayDiv.innerHTML = "";

  array.forEach((v, i) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = v * 15 + "px";
    if (state[i]) bar.classList.add(state[i]);
    bars.appendChild(bar);

    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = v;
    arrayDiv.appendChild(cell);
  });
}

function logMsg(msg) {
  log.textContent += msg + "\n";
  log.scrollTop = log.scrollHeight;
}

/* ================== STEP ENGINE ================== */
function addStep(fn) {
  steps.push(fn);
}

function play() {
  if (stepIndex >= steps.length) return;
  steps[stepIndex++]();
  setTimeout(play, speed);
}

/* ================== BUBBLE SORT ================== */
function bubbleSort() {
  let n = array.length;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {

      addStep(() => render({[j]:"compare",[j+1]:"compare"}));

      if (array[j] > array[j+1]) {
        addStep(() => {
          [array[j], array[j+1]] = [array[j+1], array[j]];
          render({[j]:"swap",[j+1]:"swap"});
          logMsg(`Swap ${array[j]} & ${array[j+1]}`);
        });
      }
    }
    addStep(() => render({[n - i - 1]:"sorted"}));
  }
}

/* ================== SELECTION SORT ================== */
function selectionSort() {
  let n = array.length;

  for (let i = 0; i < n; i++) {
    let min = i;

    for (let j = i + 1; j < n; j++) {
      addStep(() => render({[min]:"compare",[j]:"compare"}));
      if (array[j] < array[min]) min = j;
    }

    if (min !== i) {
      addStep(() => {
        [array[i], array[min]] = [array[min], array[i]];
        render({[i]:"swap",[min]:"swap"});
        logMsg(`Swap ${array[i]} & ${array[min]}`);
      });
    }

    addStep(() => render({[i]:"sorted"}));
  }
}

/* ================== QUICK SORT ================== */
function quickSort() {
  function qs(l, r) {
    if (l >= r) return;

    let pivot = array[r];
    let i = l;

    for (let j = l; j < r; j++) {
      addStep(() => render({[j]:"compare",[r]:"compare"}));

      if (array[j] < pivot) {
        addStep(() => {
          [array[i], array[j]] = [array[j], array[i]];
          render({[i]:"swap",[j]:"swap"});
        });
        i++;
      }
    }

    addStep(() => {
      [array[i], array[r]] = [array[r], array[i]];
      render({[i]:"sorted"});
    });

    qs(l, i - 1);
    qs(i + 1, r);
  }

  qs(0, array.length - 1);
}

/* ================== MERGE SORT (ADDED) ================== */
function mergeSort() {
  function merge(l, m, r) {
    let left = array.slice(l, m + 1);
    let right = array.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;

    while (i < left.length && j < right.length) {
      addStep(() => render({[k]:"compare"}));
      if (left[i] <= right[j]) {
        addStep(() => {
          array[k] = left[i++];
          render({[k]:"swap"});
        });
      } else {
        addStep(() => {
          array[k] = right[j++];
          render({[k]:"swap"});
        });
      }
      k++;
    }

    while (i < left.length) {
      addStep(() => {
        array[k++] = left[i++];
        render({[k-1]:"swap"});
      });
    }

    while (j < right.length) {
      addStep(() => {
        array[k++] = right[j++];
        render({[k-1]:"swap"});
      });
    }
  }

  function ms(l, r) {
    if (l >= r) return;
    let m = Math.floor((l + r) / 2);
    ms(l, m);
    ms(m + 1, r);
    merge(l, m, r);
  }

  ms(0, array.length - 1);
}

/* ================== LINEAR SEARCH (USER INPUT) ================== */
function linearSearch() {
  const key = Number(searchInput.value);
  if (isNaN(key)) {
    logMsg("Please enter a valid number");
    return;
  }

  for (let i = 0; i < array.length; i++) {
    addStep(() => render({[i]:"compare"}));

    if (array[i] === key) {
      addStep(() => {
        render({[i]:"found"});
        logMsg(`Found ${key} at index ${i}`);
      });
      return;
    }
  }

  addStep(() => logMsg(`Key ${key} not found`));
}

/* ================== BINARY SEARCH ================== */
function binarySearch() {
  const key = Number(searchInput.value);
  if (isNaN(key)) {
    logMsg("Please enter a valid number");
    return;
  }

  array.sort((a,b)=>a-b);
  addStep(() => render());

  let l = 0, r = array.length - 1;

  function bs() {
    if (l > r) {
      addStep(() => logMsg(`Key ${key} not found`));
      return;
    }

    let mid = Math.floor((l + r) / 2);
    addStep(() => render({[mid]:"compare"}));

    if (array[mid] === key) {
      addStep(() => {
        render({[mid]:"found"});
        logMsg(`Found ${key} at index ${mid}`);
      });
      return;
    }

    if (array[mid] < key) l = mid + 1;
    else r = mid - 1;

    bs();
  }

  bs();
}

/* ================== RUN ================== */
document.getElementById("run").onclick = () => {
  array = [...originalArray];
  steps = [];
  stepIndex = 0;
  log.textContent = "Original Array: " + JSON.stringify(array) + "\n";

  render();

  if (currentAlgo === "bubble") bubbleSort();
  if (currentAlgo === "selection") selectionSort();
  if (currentAlgo === "quick") quickSort();
  if (currentAlgo === "merge") mergeSort();
  if (currentAlgo === "linear") linearSearch();
  if (currentAlgo === "binary") binarySearch();

  play();
};

render();