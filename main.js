
const pages = []

// fill out preview canvas
const canvas = document.getElementById("preview-canvas");
const c = canvas.getContext("2d");

function drawPreview() {
	c.clearRect(0, 0, canvas.width, canvas.height);

	// if index is out of bounds, return
	const firstPageIdx = currentPreviewedSpread * 2 - 1;
	const secondPageIdx = firstPageIdx + 1;
	// if first page in spread in bounds, draw
	console.log("Drawing pages ", firstPageIdx, " and ", secondPageIdx, " of ", pages.length, ".");
	if (firstPageIdx > -1 && firstPageIdx < pages.length) {
		const img = new Image();
		img.onload = function () {
			c.drawImage(img, 0, 0, canvas.width / 2, canvas.height);
			console.log("first page drawn")
		}
		img.src = pages[firstPageIdx].data;
	}
	// if scond page is spread in bounds, draw
	if (secondPageIdx > -1 && secondPageIdx < pages.length) {
		const img = new Image();
		img.onload = function () {
			c.drawImage(img, canvas.width / 2, 0, canvas.width / 2, canvas.height);
			console.log("second page drawn")
		}
		img.src = pages[secondPageIdx].data;
	}
}

let currentPreviewedSpread = 0

canvas.onclick = function (e) {
	if (e.clientX - canvas.getBoundingClientRect().left > canvas.width / 2) {
		currentPreviewedSpread += 1;
	} else {
		currentPreviewedSpread -= 1;
	}
	drawPreview();
}


// read in files from upload
// made with the assistance of Andy E from https://stackoverflow.com/questions/3814231/loading-an-image-to-a-img-from-input-file
// and MDN Docs https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL
const fileUpload = document.getElementById("file-upload");
fileUpload.onchange = function () {
	console.log("ready to read in files");
	const files = fileUpload.files;
	// if file reader is supported and there are files to read
	if (FileReader && files) {
		let loadedFiles = 0
		let prePages = pages.length
		for (let i = 0; i < files.length; i++) {
			console.log("reading file: ", i);
			const reader = new FileReader();
        		reader.onload = function () {
				pages[i + prePages] = { name: files[i].name, data: reader.result };
				loadedFiles += 1;
				console.log("File successfuly read in and added to pages.");
				if (loadedFiles == files.length) {
					console.log("All files read in. Generating preview and page list.");
					console.log(pages);
					drawPreview();
					rebuildPageList();
				}
			}
			reader.onerror = function () {
				console.error("File read failed.");
			}
			reader.readAsDataURL(files[i]);
		}
	}
	else {
        	console.error("FileReader not present or no files to read.");
    	}
}


// create page list
const pageList = document.getElementById("page-list");
let dragData;
pageList.ondragover = function (e) {
	if (dragData == null) return;

	// prevent default
	e.preventDefault();
	
	// find reference element to place nearby if present
	// get all list items not being dragged
	const listItems = Array.from(pageList.children);
	
	// if there are any, loop through to find the closest to the mouse point that is below it in the list
	
	const ref = {
		element: null,
		relativePos: Number.NEGATIVE_INFINITY,
	};
	for (let i = 0; i < listItems.length; i++) {
		if (i == dragData.index) continue;

		const rect = listItems[i].getBoundingClientRect();
		const pos = e.clientY - rect.top - rect.height / 2;
		if (pos < 0 && pos > ref.relativePos) {
			ref.element = listItems[i];
			ref.relativePos = pos;
			dragData.dropIndex = i;
		}
	}

	// add element in proper place
	if (ref.element == null) {
		pageList.appendChild(dragData.element);
	} else {
		pageList.insertBefore(dragData.element, ref.element);
	}
}

// useful drag and drop reference for future version: https://codepen.io/scriptriz/pen/mdQRPze


function swapPages(a, b) {
	const temp = pages[a];
	pages[a] = pages[b];
	pages[b] = temp;
}

function rebuildPageList() {
	const pageListItems = []
	for (let i = 0; i < pages.length; i++) {
		if (pages[i] == null) continue;

		// create list item and name label
		const li = document.createElement("li");
		li.draggable = true;
		li.ondragstart = function () {
			console.log("Drag started for list item ", i, ".");
			dragData = {
				index: i,
				element: li,
				dropIndex: pages.length - 1,
			};
		}
		li.ondragend = function () {
			console.log("Drag ended for list item ", i, ". Swaping with ", dragData.dropIndex, ".");
			
			// rearrange pages to match list
			var page = pages.splice(i, 1)[0];
			console.log(page);
			pages.splice(dragData.dropIndex, 0, page);
			drawPreview();
			rebuildPageList();
		}

		const nameSpan = document.createElement("span");
		nameSpan.textContent = pages[i].name;
		nameSpan.classList.add("li-file-name")

		// create tool buttons
		const btnUp = document.createElement("button");
		btnUp.onclick = function () {
			swapPages(i, i-1);
			drawPreview();
			rebuildPageList();
		}
		btnUp.textContent = "^"
		btnUp.disabled = i < 1

		const btnDown = document.createElement("button");
		btnDown.onclick = function () {
			swapPages(i, i+1);
			drawPreview();
			rebuildPageList();
		}
		btnDown.textContent = "v"
		btnDown.disabled = i >= pages.length - 1
		
		const btnRemove = document.createElement("button");
		btnRemove.onclick = function () {
			pages.splice(i, 1)
			drawPreview();
			rebuildPageList();
		}
		btnRemove.textContent = "Del"


		li.append(btnUp, btnDown, nameSpan, btnRemove);
		pageListItems.push(li)
	}
	pageList.replaceChildren(...pageListItems)
}

// create print view and print

const printContent = document.getElementById("print-content");
const numPageMargin = document.getElementById("num-page-margin");
const numPageGutter = document.getElementById("num-page-gutter");

document.getElementById("btn-print").onclick = function () {
	printContent.replaceChildren();

	window.onafterprint = function() {
		console.log("Printing!");
		//printContent.replaceChildren();
		// clear blank pages created for layout :)
		for (let i = pages.length; i > -1; i--) {
			if (pages[i] == null) pages.splice(i, 1);
		}
	}

	const margin = numPageMargin.value + "in"
	const gutter = numPageGutter.value + "in"
	const pageWidth = (5.5 - numPageMargin.value - numPageGutter.value / 2) + "in"
	const pageHeight = (8.5 - numPageMargin.value * 2) + "in"

	let totalPageCount = Math.ceil(pages.length / 4) * 4;
	while (pages.length < totalPageCount) {
		pages.splice(pages.length - 1, 0, null);
	}

	let pagesReady = 0


	for (let s = 0; s < pages.length / 4; s++) {
		// build and add sheet side a
		const sideA = document.createElement("div");
		sideA.classList.add("sheet");
		sideA.append(makePage(pages.length - 2 * s - 1));
		sideA.append(makePage(2 * s));
		sideA.style.padding = margin;
		sideA.style.gap = gutter;
	
		// build and add sheet side b
		const sideB = document.createElement("div")
		sideB.classList.add("sheet")
		sideB.append(makePage(2 * s + 1));
		sideB.append(makePage(pages.length - 2 * s - 2));
		sideB.style.padding = margin;
		sideB.style.gap = gutter;
		
		printContent.append(sideA, sideB);
		console.log("Sheet ", s, " added to print content.")
	}

	function makePage(pageIndex) {
		const img = new Image();
		img.onload = function () {
			pagesReady += 1;
			if (pagesReady == pages.length) {
				window.print()
			}
		}
		if (pages[pageIndex] == null) {
			img.src = "blank.png"
		}
		else { 
			img.src = pages[pageIndex].data;
		}
		const imgContainer = document.createElement("div");
		imgContainer.style.width = pageWidth;
		imgContainer.style.height = pageHeight;
		console.log("adding styles", pageWidth, pageHeight);
		imgContainer.append(img)
		return imgContainer
	}
};