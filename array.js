const originalArray = [1,4,2,7,6,2,4,5,9,4,2,8,7,2,2];
let array = [];
let steps = [];
let stepIndex = 0;
let speed = 300;
let currentAlgo = "bubble";

let activeSwap = []; // 🔴 ARRAY TRACKER

const bars = document.getElementById("bars");
const arrayDiv = document.getElementById("array");
const log = document.getElementById("log");

document.getElementById("speed").oninput = e => speed = +e.target.value;

/* ---------- RENDER ---------- */
function render(state = {}) {
  bars.innerHTML = "";
  arrayDiv.innerHTML = "";

  array.forEach((v, i) => {
    /* BAR */
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = v * 15 + "px";

    if (state[i]) bar.classList.add(state[i]);
    if (activeSwap.includes(i)) bar.classList.add("swapTrack");

    bars.appendChild(bar);

    /* ARRAY CELL */
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = v;

    if (activeSwap.includes(i)) cell.classList.add("swapTrack");

    arrayDiv.appendChild(cell);
  });
}

function logMsg(msg) {
  log.textContent += msg + "\n";
  log.scrollTop = log.scrollHeight;
}

/* ---------- STEP ENGINE ---------- */
function addStep(fn) {
  steps.push(fn);
}

function play() {
  if (stepIndex >= steps.length) {
    activeSwap = [];
    render();
    return;
  }
  steps[stepIndex++]();
  setTimeout(play, speed);
}

/* ---------- BUBBLE SORT ---------- */
function bubbleSort() {
  let work = [...array];
  let n = work.length;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {

      addStep(() => {
        activeSwap = [];
        render({[j]:"compare",[j+1]:"compare"});
      });

      if (work[j] > work[j+1]) {

        addStep(() => {
          activeSwap = [j, j+1];
          render({[j]:"swapStart",[j+1]:"swapStart"});
        });

        [work[j], work[j+1]] = [work[j+1], work[j]];

        addStep(() => {
          [array[j], array[j+1]] = [array[j+1], array[j]];
          render({[j]:"swap",[j+1]:"swap"});
          logMsg(`Swap ${array[j]} & ${array[j+1]}`);
        });
      }
    }

    addStep(() => {
      activeSwap = [];
      render({[n - i - 1]:"sorted"});
    });
  }
}

/* ---------- SELECTION SORT ---------- */
function selectionSort() {
  let work = [...array];
  let n = work.length;

  for (let i = 0; i < n; i++) {
    let min = i;

    for (let j = i + 1; j < n; j++) {
      addStep(() => {
        activeSwap = [];
        render({[min]:"compare",[j]:"compare"});
      });
      if (work[j] < work[min]) min = j;
    }

    [work[i], work[min]] = [work[min], work[i]];

    addStep(() => {
      activeSwap = [i, min];
      [array[i], array[min]] = [array[min], array[i]];
      render({[i]:"swap",[min]:"swap"});
      logMsg(`Swap ${array[i]} & ${array[min]}`);
    });

    addStep(() => {
      activeSwap = [];
      render({[i]:"sorted"});
    });
  }
}

/* ---------- QUICK SORT ---------- */
function quickSort() {
  let work = [...array];

  function qs(l, r) {
    if (l >= r) return;
    let pivot = work[r];
    let i = l;

    for (let j = l; j < r; j++) {
      addStep(() => {
        activeSwap = [];
        render({[j]:"compare",[r]:"compare"});
      });

      if (work[j] < pivot) {
        [work[i], work[j]] = [work[j], work[i]];

        addStep(() => {
          activeSwap = [i, j];
          [array[i], array[j]] = [array[j], array[i]];
          render({[i]:"swap",[j]:"swap"});
        });
        i++;
      }
    }

    [work[i], work[r]] = [work[r], work[i]];

    addStep(() => {
      activeSwap = [i, r];
      [array[i], array[r]] = [array[r], array[i]];
      render({[i]:"sorted"});
    });

    qs(l, i - 1);
    qs(i + 1, r);
  }

  qs(0, work.length - 1);
}

/* ---------- LINEAR SEARCH ---------- */
function linearSearch(key) {
  for (let i = 0; i < array.length; i++) {
    addStep(() => {
      activeSwap = [i];
      render({[i]:"compare"});
    });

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

/* ---------- BINARY SEARCH ---------- */
function binarySearch(key) {
  array.sort((a,b)=>a-b);
  addStep(() => render());

  let l = 0, r = array.length - 1;
  while (l <= r) {
    let mid = Math.floor((l + r) / 2);
    addStep(() => {
      activeSwap = [mid];
      render({[mid]:"compare"});
    });

    if (array[mid] === key) {
      addStep(() => {
        render({[mid]:"found"});
        logMsg(`Found ${key} at index ${mid}`);
      });
      return;
    }
    if (array[mid] < key) l = mid + 1;
    else r = mid - 1;
  }
  addStep(() => logMsg(`Key ${key} not found`));
}

/* ---------- RUN ---------- */
document.getElementById("run").onclick = () => {
  array = [...originalArray];
  steps = [];
  stepIndex = 0;
  activeSwap = [];

  log.textContent = "original array = " + JSON.stringify(array) + "\n";

  render();

  if (currentAlgo === "bubble") bubbleSort();
  if (currentAlgo === "selection") selectionSort();
  if (currentAlgo === "quick") quickSort();
  if (currentAlgo === "linear") linearSearch(5);
  if (currentAlgo === "binary") binarySearch(5);

  play();
};

render();