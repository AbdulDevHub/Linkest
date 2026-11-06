let myLeads = []
let lastSelectedIndex = null

// Cache DOM elements
const elements = {
  input: document.getElementById("input-el"),
  inputIndex: document.getElementById("input-index"),
  inputBtn: document.getElementById("input-btn"),
  list: document.getElementById("ul-el"),
  deleteBtn: document.getElementById("delete-btn"),
  tabBtn: document.getElementById("tab-btn"),
  openFilesBtn: document.getElementById("open-files-btn"),
  openLinksBtn: document.getElementById("open-links-btn"),
  copyBtn: document.getElementById("copy-btn"),
  fileInput: document.getElementById("file-input")
}

// ============ Constants ============
const URL_REGEX = /^https?:\/\//i
const GOOGLE_SEARCH_URL = "https://www.google.com/search?q="

// ============ Utilities ============
const storage = {
  get: () => JSON.parse(localStorage.getItem("myLeads")),
  set: (data) => localStorage.setItem("myLeads", JSON.stringify(data))
}

const deletedStorage = {
  get: () => JSON.parse(localStorage.getItem("deletedLeads")) || [],
  set: (data) => localStorage.setItem("deletedLeads", JSON.stringify(data)),
  add(items) {
    const now = Date.now()
    const cutoff = now - 24 * 60 * 60 * 1000

    // Load existing, purge entries older than 24 hours, then prepend new ones
    const existing = this.get().filter(entry => entry.deletedAt > cutoff)
    const newEntries = items.map(value => ({ value, deletedAt: now }))
    this.set([...newEntries, ...existing])
  }
}

const isURL = (text) => URL_REGEX.test(text)

const makeURL = (text) => 
  isURL(text) ? text : GOOGLE_SEARCH_URL + encodeURIComponent(text)

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
  } catch (err) {
    console.error("Clipboard copy failed", err)
  }
}

// ============ Load ============
const storedLeads = storage.get()
if (storedLeads) {
  myLeads = storedLeads
  render(myLeads)
}

// ============ Render ============
function render(leads) {
  elements.list.innerHTML = leads
    .map((lead, i) => {
      const index = i + 1
      const url = makeURL(lead)
      const className = isURL(lead) ? "" : "notURL"

      return `
        <li data-index="${index}" class="${className}">
          <button class="index-btn" data-index="${index}">${index}</button>
          <a class="lead-link" href="${url}">${lead}</a>
        </li>
      `
    })
    .join("")

  attachEventHandlers()
}

// ============ Selection Logic ============
function attachEventHandlers() {
  const buttons = elements.list.querySelectorAll(".index-btn")
  const items = elements.list.querySelectorAll("li")

  buttons.forEach((btn) => {
    btn.addEventListener("click", handleIndexButtonClick)
    btn.addEventListener("pointerdown", handleDragStart)
  })

  items.forEach((li) => {
    li.addEventListener("click", handleItemClick)
  })
}

function handleIndexButtonClick(e) {
  e.stopPropagation()

  const index = parseInt(this.dataset.index)
  const li = this.closest("li")

  if (e.shiftKey && lastSelectedIndex !== null) {
    selectRange(lastSelectedIndex, index)
  } else {
    toggleSelection(li, this)
  }

  lastSelectedIndex = index
}

async function handleItemClick(e) {
  // Ignore index button and allow Ctrl/Cmd+click to open links
  if (e.target.classList.contains("index-btn") || e.ctrlKey || e.metaKey) {
    return
  }

  e.preventDefault()

  const index = parseInt(this.dataset.index)
  const btn = this.querySelector(".index-btn")

  // Shift+Click selects a range from the last selected item
  if (e.shiftKey && lastSelectedIndex !== null) {
    selectRange(lastSelectedIndex, index)
    lastSelectedIndex = index
    return
  }

  toggleSelection(this, btn)
  lastSelectedIndex = this.classList.contains("selected") ? index : null

  await copyToClipboard(myLeads[index - 1])
}

function toggleSelection(li, btn) {
  li.classList.toggle("selected")
  btn.classList.toggle("selected")
}

function selectRange(from, to) {
  const [start, end] = [Math.min(from, to), Math.max(from, to)]
  const items = elements.list.querySelectorAll("li")

  for (let i = start - 1; i <= end - 1; i++) {
    items[i].classList.add("selected")
    items[i].querySelector(".index-btn").classList.add("selected")
  }
}

function clearSelection() {
  elements.list
    .querySelectorAll(".selected")
    .forEach((el) => el.classList.remove("selected"))
  lastSelectedIndex = null
}

function getSelectedIndices() {
  return Array.from(elements.list.querySelectorAll("li.selected"))
    .map((li) => parseInt(li.dataset.index))
}

// ============ Drag-and-Drop Reordering ============
// Drag by the index button. Rows move live in the DOM (no extra styling);
// the new order is saved and re-rendered on drop. Esc cancels.
const DRAG_THRESHOLD = 4
const AUTOSCROLL_EDGE = 30
let drag = null
let suppressNextClick = false

function handleDragStart(e) {
  if (e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey) return

  drag = {
    btn: this,
    li: this.closest("li"),
    pointerId: e.pointerId,
    startY: e.clientY,
    active: false,
    moving: [],
    originalOrder: []
  }

  // Listen on window: moving the row in the DOM drops pointer capture on the button
  window.addEventListener("pointermove", handleDragMove)
  window.addEventListener("pointerup", handleDragEnd)
  window.addEventListener("pointercancel", cancelDrag)
}

function beginDrag() {
  const items = Array.from(elements.list.querySelectorAll("li"))
  drag.active = true
  drag.originalOrder = items
  drag.moving = drag.li.classList.contains("selected")
    ? items.filter((li) => li.classList.contains("selected"))
    : [drag.li]
  // Stop text selection while dragging
  document.getSelection().removeAllRanges()
  document.documentElement.classList.add("dragging")
  drag.scrollFrame = requestAnimationFrame(autoScrollLoop)
}

function handleDragMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return

  if (!drag.active) {
    if (Math.abs(e.clientY - drag.startY) < DRAG_THRESHOLD) return
    beginDrag()
  }

  e.preventDefault()
  drag.lastY = e.clientY
  placeMovingRows()
}

// Keeps scrolling while the cursor rests near the popup's top/bottom edge
function autoScrollLoop() {
  if (!drag || !drag.active) return
  const y = drag.lastY
  const step = y < AUTOSCROLL_EDGE ? -10 : y > window.innerHeight - AUTOSCROLL_EDGE ? 10 : 0
  if (step) {
    window.scrollBy(0, step)
    placeMovingRows()
  }
  drag.scrollFrame = requestAnimationFrame(autoScrollLoop)
}

function placeMovingRows() {
  const y = drag.lastY

  // Insert the moving block before the first stationary row whose midpoint is below the cursor
  const stationary = Array.from(elements.list.querySelectorAll("li"))
    .filter((li) => !drag.moving.includes(li))
  const before = stationary.find((li) => {
    const rect = li.getBoundingClientRect()
    return y < rect.top + rect.height / 2
  }) || null

  // Skip DOM work if the block is already in place
  const lastMoving = drag.moving[drag.moving.length - 1]
  const contiguous = drag.moving.every((li, i) => i === 0 || drag.moving[i - 1].nextElementSibling === li)
  if (contiguous && lastMoving.nextElementSibling === before) return

  drag.moving.forEach((li) => elements.list.insertBefore(li, before))
}

function handleDragEnd(e) {
  if (!drag || e.pointerId !== drag.pointerId) return

  const wasActive = drag.active
  const draggedLi = drag.li
  const newOrder = Array.from(elements.list.querySelectorAll("li"))
  const changed = wasActive && newOrder.some((li, i) => li !== drag.originalOrder[i])
  endDrag()

  if (!wasActive) return // plain click: let the click handler toggle selection

  suppressClickAfterDrag()
  if (!changed) return

  // Rebuild data from the new DOM order (data-index still holds each row's old position)
  const oldIndices = newOrder.map((li) => parseInt(li.dataset.index))
  const selectedOld = new Set(getSelectedIndices())
  const draggedOld = parseInt(draggedLi.dataset.index)
  const toNewIndex = (oldIndex) => oldIndices.indexOf(oldIndex) + 1

  myLeads = oldIndices.map((i) => myLeads[i - 1])
  storage.set(myLeads)
  render(myLeads)

  // Keep every selected row (moved or not) selected in its new spot
  const items = elements.list.querySelectorAll("li")
  oldIndices.forEach((oldIndex, newPos) => {
    if (selectedOld.has(oldIndex)) {
      items[newPos].classList.add("selected")
      items[newPos].querySelector(".index-btn").classList.add("selected")
    }
  })

  if (selectedOld.has(draggedOld)) lastSelectedIndex = toNewIndex(draggedOld)
  else if (lastSelectedIndex !== null) lastSelectedIndex = toNewIndex(lastSelectedIndex)
}

function cancelDrag() {
  if (!drag) return
  if (drag.active) {
    drag.originalOrder.forEach((li) => elements.list.appendChild(li))
    // Esc cancels before the button is released; swallow the click that release causes
    window.addEventListener("pointerup", suppressClickAfterDrag, { once: true })
  }
  endDrag()
}

function endDrag() {
  cancelAnimationFrame(drag.scrollFrame)
  document.documentElement.classList.remove("dragging")
  window.removeEventListener("pointermove", handleDragMove)
  window.removeEventListener("pointerup", handleDragEnd)
  window.removeEventListener("pointercancel", cancelDrag)
  drag = null
}

// Swallow the click that follows a drag so it doesn't toggle selection or copy
window.addEventListener("click", (e) => {
  if (suppressNextClick) {
    suppressNextClick = false
    e.stopPropagation()
    e.preventDefault()
  }
}, true)

function suppressClickAfterDrag() {
  suppressNextClick = true
  // Clear it if no click follows (e.g. released over another row), so later clicks still work
  setTimeout(() => { suppressNextClick = false }, 0)
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drag && drag.active) {
    e.preventDefault()
    cancelDrag()
  }
})

// ============ Ctrl/Cmd + A ============
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
    // If the active/target element is an input or textarea, let the default behavior happen
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
      return
    }

    e.preventDefault()

    const items = elements.list.querySelectorAll("li")
    const allSelected = elements.list.querySelectorAll("li.selected").length === items.length

    if (allSelected) {
      clearSelection()
    } else {
      items.forEach((li) => {
        li.classList.add("selected")
        li.querySelector(".index-btn").classList.add("selected")
      })
    }
  }
})

// ============ Delete ============
function handleDelete() {
  const selectedIndices = getSelectedIndices()
  const deleted = []
  let deletedFromIndex = null

  if (selectedIndices.length) {
    // Sort descending to avoid index shifting during deletion
    const sortedIndices = selectedIndices.sort((a, b) => b - a)
    deletedFromIndex = Math.min(...selectedIndices)
    
    sortedIndices.forEach((i) => {
      deleted.unshift(myLeads.splice(i - 1, 1)[0])
    })
  } else if (myLeads.length) {
    deletedFromIndex = 1
    deleted.push(myLeads.shift())
  }

  if (deleted.length) {
    deletedStorage.add(deleted)
    elements.input.value = deleted.join(" + ")
    elements.inputIndex.value = deletedFromIndex
    storage.set(myLeads)
    clearSelection()
    render(myLeads)
  }
}

elements.deleteBtn.addEventListener("click", handleDelete)

window.addEventListener("keydown", (e) => {
  if (e.key === "Delete" && elements.input.value.trim() === "") {
    handleDelete()
  }
})

// ============ Save Input ============
elements.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") elements.inputBtn.click()
})

elements.inputBtn.addEventListener("click", () => {
  const inputValue = elements.input.value.trim()
  if (!inputValue) return

  const indexValue = elements.inputIndex.value.trim()
  
  if (indexValue) {
    const index = parseInt(indexValue, 10) - 1
    
    // Insert at specified position or append if out of range
    if (index >= 0 && index <= myLeads.length) {
      myLeads.splice(index, 0, inputValue)
    } else {
      myLeads.push(inputValue)
    }
    
    // Clear the index input after use
    elements.inputIndex.value = ""
  } else {
    // No index specified, add to beginning
    myLeads.unshift(inputValue)
  }

  elements.input.value = ""
  storage.set(myLeads)
  render(myLeads)
})

// ============ Save Tab ============
elements.tabBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const indexValue = elements.inputIndex.value.trim()
    
    if (indexValue) {
      const index = parseInt(indexValue, 10) - 1
      
      // Insert at specified position or append if out of range
      if (index >= 0 && index <= myLeads.length) {
        myLeads.splice(index, 0, tabs[0].url)
      } else {
        myLeads.push(tabs[0].url)
      }
      
      // Clear the index input after use
      elements.inputIndex.value = ""
    } else {
      // No index specified, add to beginning
      myLeads.unshift(tabs[0].url)
    }
    
    storage.set(myLeads)
    render(myLeads)
  })
})

// ============ Open Links ============
elements.openLinksBtn.addEventListener("click", () => {
  const selectedIndices = getSelectedIndices()
  const indicesToOpen = selectedIndices.length ? selectedIndices : (myLeads.length ? [1] : [])

  indicesToOpen.forEach((i) => {
    const url = makeURL(myLeads[i - 1])
    window.open(url, "_blank")
  })
})

// ============ Copy Selected ============
elements.copyBtn.addEventListener("click", async () => {
  const selectedIndices = getSelectedIndices()
  if (!selectedIndices.length) return

  const text = selectedIndices
    .sort((a, b) => a - b)
    .map((i) => myLeads[i - 1])
    .join("\n")

  await copyToClipboard(text)
})

// ============ File Input ============
elements.openFilesBtn.addEventListener("click", () => {
  elements.fileInput.click()
})

elements.fileInput.addEventListener("change", function () {
  Array.from(this.files).forEach((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const blob = new Blob([e.target.result], { type: file.type })
      chrome.tabs.create({ url: URL.createObjectURL(blob) })
    }
    reader.readAsArrayBuffer(file)
  })
})