
const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const fileList = document.getElementById("fileList");
const fileSection = document.getElementById("fileSection");
const fileCount = document.getElementById("fileCount");
const totalSize = document.getElementById("totalSize");
const uploadButton = document.getElementById("uploadButton");

let selectedFiles = [];

function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 ** 3) return (bytes / 1024 ** 2).toFixed(1) + " MB";

    return (bytes / 1024 ** 3).toFixed(2) + " GB";
}

function renderFiles() {
    fileList.innerHTML = "";

    const total = selectedFiles.reduce(
        (sum, file) => sum + file.size, 0
    );

    fileCount.textContent =
        `${selectedFiles.length} file${selectedFiles.length !== 1 ? "s" : ""}`;

    totalSize.textContent = formatSize(total);

    fileSection.classList.toggle(
        "hidden",
        selectedFiles.length === 0
    );

    uploadButton.disabled = selectedFiles.length === 0;

    selectedFiles.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "file-item";

        const symbol = document.createElement("span");
        symbol.className = "file-symbol";
        symbol.textContent = "▤";

        const details = document.createElement("div");
        details.className = "file-details";

        const name = document.createElement("div");
        name.className = "file-name";
        name.textContent = file.name;

        const size = document.createElement("div");
        size.className = "file-size";
        size.textContent = formatSize(file.size);

        const remove = document.createElement("button");
        remove.className = "remove-file";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Remove " + file.name);

        remove.addEventListener("click", () => {
            selectedFiles.splice(index, 1);
            renderFiles();
        });

        details.append(name, size);
        item.append(symbol, details, remove);

        fileList.appendChild(item);
    });
}

function addFiles(files) {
    for (const file of files) {
        const alreadyAdded = selectedFiles.some(
            existing =>
                existing.name === file.name &&
                existing.size === file.size &&
                existing.lastModified === file.lastModified
        );

        if (!alreadyAdded) {
            selectedFiles.push(file);
        }
    }

    renderFiles();
}

fileInput.addEventListener("change", event => {
    addFiles(event.target.files);
    fileInput.value = "";
});

dropZone.addEventListener("dragover", event => {
    event.preventDefault();
    dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", event => {
    event.preventDefault();
    dropZone.classList.remove("dragging");

    addFiles(event.dataTransfer.files);
});

async function checkServer() {
    const statusDot = document.getElementById("statusDot");
    const connectionText = document.getElementById("connectionText");

    try {
        const response = await fetch("/health");

        if (!response.ok) {
            throw new Error("Server unavailable");
        }

        const data = await response.json();

        if (data.status !== "online") {
            throw new Error("Unexpected server status");
        }

        statusDot.className = "status-dot online";
        connectionText.textContent = "Server connected";

    } catch (error) {
        statusDot.className = "status-dot offline";
        connectionText.textContent = "Server disconnected";
    }
}

uploadButton.addEventListener("click", () => {
    alert("File upload API is not connected yet. Coming in our next milestone!");
});

checkServer();
setInterval(checkServer, 10000);

