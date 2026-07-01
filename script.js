// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

let completedCourses = [];
let pendingCourses = [];

// DOM Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const loader = document.getElementById('loader');
const uploadText = document.getElementById('upload-text');
const errorMsg = document.getElementById('error-msg');
const uploadView = document.getElementById('upload-view');
const resultsView = document.getElementById('results-view');

// Event Listeners for Drag and Drop
dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
});
dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
});
dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
});
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
});

function showError(msg) {
    errorMsg.innerText = msg;
    errorMsg.style.display = 'block';
    loader.style.display = 'none';
    uploadText.style.display = 'block';
}

async function handleFile(file) {
    if (file.type !== "application/pdf") {
        showError("Please upload a valid PDF file.");
        return;
    }

    errorMsg.style.display = 'none';
    loader.style.display = 'block';
    uploadText.style.display = 'none';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const text = await extractTextFromPDF(arrayBuffer);
        const data = parseTranscript(text);
        
        if (data.completedCourses.length === 0) {
            showError("Could not find any courses. Make sure this is a UQ Unofficial Transcript.");
            return;
        }

        completedCourses = data.completedCourses;
        pendingCourses = data.pendingCourses;

        // Transition to results view
        uploadView.style.display = 'none';
        resultsView.style.display = 'block';
        
        initDashboard();

    } catch (err) {
        console.error(err);
        showError("An error occurred while reading the PDF.");
    }
}

async function extractTextFromPDF(fileData) {
    const pdf = await pdfjsLib.getDocument({data: fileData}).promise;
    let fullText = "";
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        const items = textContent.items;
        // Sort items by Y descending, then X ascending
        items.sort((a, b) => {
            if (Math.abs(b.transform[5] - a.transform[5]) > 2) {
                return b.transform[5] - a.transform[5];
            }
            return a.transform[4] - b.transform[4];
        });

        let lastY = -1;
        let line = "";
        for (const item of items) {
            const currentY = item.transform[5];
            if (lastY !== -1 && Math.abs(currentY - lastY) > 2) {
                fullText += line.trim() + "\n";
                line = "";
            }
            line += item.str + " ";
            lastY = currentY;
        }
        fullText += line.trim() + "\n";
    }
    return fullText;
}

function parseTranscript(text) {
    const lines = text.split('\n');
    let completed = [];
    let pending = [];
    
    for (let line of lines) {
        line = line.trim();
        
        const codeMatch = line.match(/^([A-Z]{4}\s+\d{4})\s+(.+)$/);
        if (codeMatch) {
            const code = codeMatch[1].replace(/\s+/, ' ');
            const rest = codeMatch[2];
            
            // Match completed: CourseName 2.00 2.00 5 10.000
            const completedMatch = rest.match(/(.+?)\s+(\d+\.\d{2})\s+(\d+\.\d{2})\s+([1-7]|T|P|F)\s+(\d+\.\d{3})$/);
            // Match pending: CourseName 2.00
            const pendingMatch = rest.match(/(.+?)\s+(\d+\.\d{2})$/);
            
            if (completedMatch) {
                const grade = completedMatch[4];
                // Ignore non-GPA grades
                if (grade !== 'T' && grade !== 'P') {
                    completed.push({
                        code: code,
                        name: completedMatch[1].trim(),
                        units: parseFloat(completedMatch[2]),
                        grade: parseInt(grade)
                    });
                }
            } else if (pendingMatch && !rest.toLowerCase().includes("transfer credit")) {
                pending.push({
                    code: code,
                    name: pendingMatch[1].trim(),
                    units: parseFloat(pendingMatch[2]),
                    grade: 7 // default to 7 for predictor
                });
            }
        }
    }
    
    return { completedCourses: completed, pendingCourses: pending };
}

// UQ Honours Year Level Calculation Rules
function getYearLevel(courseCode) {
    const firstDigit = parseInt(courseCode.match(/\d/)[0]);
    if (firstDigit >= 1 && firstDigit <= 4) return firstDigit;
    if (firstDigit === 6) return 4;
    if (firstDigit === 7) return 5;
    return 1;
}

function initDashboard() {
    renderCourseList();
    renderSliders();
    calculateWGPA();
}

function renderCourseList() {
    const list = document.getElementById('course-list');
    list.innerHTML = '';
    
    if (completedCourses.length === 0) {
        list.innerHTML = '<div style="color: var(--text-muted); padding: 1rem 0;">No completed courses found.</div>';
    }

    completedCourses.forEach(course => {
        const yl = getYearLevel(course.code);
        const el = document.createElement('div');
        el.className = 'course-item';
        el.innerHTML = `
            <div class="c-info">
                <span class="c-code">${course.code}</span>
                <span class="c-name">${course.name} (YL ${yl}, ${course.units}U)</span>
            </div>
            <div class="c-grade">Grade: ${course.grade}</div>
        `;
        list.appendChild(el);
    });
}

function renderSliders() {
    const container = document.getElementById('sliders-container');
    container.innerHTML = '';
    
    if (pendingCourses.length === 0) {
        container.innerHTML = '<div style="color: var(--text-muted); padding: 1rem 0;">No pending courses found. You are done!</div>';
        return;
    }

    pendingCourses.forEach((course, index) => {
        const yl = getYearLevel(course.code);
        const group = document.createElement('div');
        group.className = 'slider-group';
        
        group.innerHTML = `
            <div class="slider-header">
                <div class="c-info">
                    <span class="course-name">${course.code}</span>
                    <span class="c-name">${course.name} (YL ${yl}, ${course.units}U)</span>
                </div>
                <span class="course-grade" id="grade-val-${index}">${course.grade}</span>
            </div>
            <input type="range" min="1" max="7" value="${course.grade}" id="slider-${index}" 
                   oninput="updatePendingGrade(${index}, this.value)">
        `;
        container.appendChild(group);
    });
}

window.updatePendingGrade = function(index, value) {
    pendingCourses[index].grade = parseInt(value);
    document.getElementById(`grade-val-${index}`).innerText = value;
    calculateWGPA();
}

function calculateWGPA() {
    let totalGradePoints = 0;
    let totalWeight = 0;

    // Base transcript
    completedCourses.forEach(c => {
        const yl = getYearLevel(c.code);
        totalGradePoints += c.grade * c.units * yl;
        totalWeight += c.units * yl;
    });

    document.getElementById('current-points').innerText = totalGradePoints;
    document.getElementById('current-weight').innerText = totalWeight;

    // Add pending courses to prediction
    pendingCourses.forEach(c => {
        const yl = getYearLevel(c.code);
        totalGradePoints += c.grade * c.units * yl;
        totalWeight += c.units * yl;
    });

    const wgpa = totalWeight > 0 ? (totalGradePoints / totalWeight) : 0;
    updateWGPAUI(wgpa);
}

function updateWGPAUI(wgpa) {
    const display = document.getElementById('wgpa-display');
    const classDisplay = document.getElementById('class-display');
    const bar = document.getElementById('progress-bar');
    
    display.innerText = wgpa.toFixed(3);
    
    const percent = Math.min(100, Math.max(0, (wgpa / 7.0) * 100));
    bar.style.width = percent + '%';

    let honoursClass = "";
    let classStyle = "";
    let color = "";

    if (wgpa >= 6.200) {
        honoursClass = "Class I Honours \uD83C\uDF1F";
        classStyle = "class-1";
        color = "#a78bfa";
    } else if (wgpa >= 5.650) {
        honoursClass = "Class IIA Honours";
        classStyle = "class-2a";
        color = "#34d399";
    } else if (wgpa >= 5.000) {
        honoursClass = "Class IIB Honours";
        classStyle = "class-2b";
        color = "#fbbf24";
    } else if (wgpa >= 4.000) {
        honoursClass = "Class IIIA Honours";
        classStyle = "class-3";
        color = "#f87171";
    } else {
        honoursClass = "Class IIIB Honours";
        classStyle = "class-3";
        color = "#ef4444";
    }

    classDisplay.className = "wgpa-class " + classStyle;
    classDisplay.innerText = honoursClass;
    display.style.color = color;
}
