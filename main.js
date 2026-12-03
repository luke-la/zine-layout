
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
	if (e.clientX > canvas.width / 2) {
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
const pageList = document.getElementById("page-list")

function rebuildPageList() {
	const pageListItems = []
	for (let i = 0; i < pages.length; i++) {
		// creat list item and name label
		const li = document.createElement("li");
		const span = document.createElement("span");
		span.textContent = pages[i].name;

		// create tool buttons
		const btnUp = document.createElement("button");
		btnUp.onclick = function () {
			const temp = pages[i];
			pages[i] = pages[i-1];
			pages[i-1] = temp;
			drawPreview();
			rebuildPageList();
		}
		btnUp.textContent = "^"
		btnUp.disabled = i < 1

		const btnDown = document.createElement("button");
		btnDown.onclick = function () {
			const temp = pages[i];
			pages[i] = pages[i+1];
			pages[i+1] = temp;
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


		li.append(btnUp, btnDown, span, btnRemove);
		pageListItems.push(li)
	}
	pageList.replaceChildren(...pageListItems)
}

// create print view and print

let printContent = document.getElementById("print-content");

document.getElementById("btn-print").onclick = function () {
	
	let totalPageCount = Math.ceil(pages.length / 4) * 4;
	while (pages.length < totalPageCount) {
		pages.splice(pages.length - 1, 0, null);
	}

	let orderedPageIndexes = []
	
	for (let s = 0; s < pages.length / 4; s++) {
		orderedPageIndexes.push(pages.length - 2 * s);
		orderedPageIndexes.push(2 * s + 1);
		orderedPageIndexes.push(2 * s + 2);
		orderedPageIndexes.push(pages.length - 2 * s - 1);
	}
	console.log(orderedPageIndexes)

	let imagesBuilt = 0;
	for (let index of orderedPageIndexes) {
		console.log(index)
		const img = new Image();
		img.onload = function () {
			imagesBuilt += 1
			if (imagesBuilt == pages.length) {
				window.print()
				window.onafterprint = function() {
					printContent.replaceChildren()
				}
			}
		}
		if (pages[index - 1] == null) {
			img.src = "blank.png"
		}
		else { 
			img.src = pages[index - 1].data;
		}
		img.style.width = "5.25in"
		img.style.margin = "0.125in"
		printContent.append(img)
	}
};