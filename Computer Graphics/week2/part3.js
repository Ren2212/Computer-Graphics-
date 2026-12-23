// Global arrays to track points and triangles
let drawnPoints = [];
let drawnTriangles = [];

window.onload = function startWebGL() {
	const canvas = document.getElementById("canvas-webgl");
	const glContext = WebGLUtils.setupWebGL(canvas);
	const maximumVertices = 10000;
	let currentIndex = 0;
	let triangleCounter = 0;

	const colorOptions = [
		vec4(0.0, 0.0, 0.0, 1.0), // black
		vec4(1.0, 0.0, 0.0, 1.0), // red
		vec4(1.0, 1.0, 0.0, 1.0), // yellow
		vec4(0.0, 1.0, 0.0, 1.0), // green
		vec4(0.0, 0.0, 1.0, 1.0), // blue
		vec4(1.0, 0.0, 1.0, 1.0), // magenta
		vec4(0.0, 1.0, 1.0, 1.0), // cyan
		vec4(1.0, 1.0, 1.0, 1.0), // white
		vec4(0.3921, 0.5843, 0.9294, 1.0), // cornflower blue
	];
	let selectedColorIndex = 0;
	let backgroundColorIndex = 8;
	let drawingMode = 0; // 0 for points, 1 for triangles

	glContext.clearColor(...colorOptions[backgroundColorIndex]);

	const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
	glContext.useProgram(shaderProgram);

	const canvasElement = document.getElementById("canvas-webgl");
	const colorSelector = document.getElementById("colorSelector");
	const backgroundSelector = document.getElementById("backgroundSelector");
	const resetButton = document.getElementById("resetButton");

	const vertexBuffer = glContext.createBuffer();
	glContext.bindBuffer(glContext.ARRAY_BUFFER, vertexBuffer);
	glContext.bufferData(glContext.ARRAY_BUFFER, maximumVertices * sizeof['vec2'], glContext.STATIC_DRAW);

	const vertexPosition = glContext.getAttribLocation(shaderProgram, "positionAttribute");
	glContext.vertexAttribPointer(vertexPosition, 2, glContext.FLOAT, false, 0, 0);
	glContext.enableVertexAttribArray(vertexPosition);

	const colorBuffer = glContext.createBuffer();
	glContext.bindBuffer(glContext.ARRAY_BUFFER, colorBuffer);
	glContext.bufferData(glContext.ARRAY_BUFFER, maximumVertices * sizeof['vec4'], glContext.STATIC_DRAW);

	const vertexColor = glContext.getAttribLocation(shaderProgram, "colorAttribute");
	glContext.vertexAttribPointer(vertexColor, 4, glContext.FLOAT, false, 0, 0);
	glContext.enableVertexAttribArray(vertexColor);

	// Render the scene
	render(glContext);

	canvasElement.addEventListener("click", function (event) {
		const boundingRect = event.target.getBoundingClientRect();
		const clickPosition = vec2(
			2 * (event.clientX - boundingRect.left) / canvas.width - 1,
			2 * (canvas.height - event.clientY + boundingRect.top - 1) / canvas.height - 1
		);

		glContext.bindBuffer(glContext.ARRAY_BUFFER, vertexBuffer);
		if (drawingMode === 1 && triangleCounter === 2) {
			drawnPoints.pop();
			drawnTriangles.push(drawnPoints.pop());
			triangleCounter = 0;
		} else {
			drawnPoints.push(currentIndex);
			if (drawingMode === 1) triangleCounter++;
		}

		glContext.bufferSubData(glContext.ARRAY_BUFFER, currentIndex * sizeof['vec2'], flatten(clickPosition));
		glContext.bindBuffer(glContext.ARRAY_BUFFER, colorBuffer);
		glContext.bufferSubData(glContext.ARRAY_BUFFER, currentIndex * sizeof['vec4'], flatten(vec4(colorOptions[selectedColorIndex])));
		currentIndex = (currentIndex + 1) % maximumVertices;
		render(glContext);
	});

	colorSelector.addEventListener("change", function () {
		selectedColorIndex = colorSelector.selectedIndex;
	});

	backgroundSelector.addEventListener("change", function () {
		backgroundColorIndex = backgroundSelector.selectedIndex;
	});

	resetButton.addEventListener("click", function () {
		drawnPoints = [];
		drawnTriangles = [];
		currentIndex = 0;
		glContext.clearColor(...colorOptions[backgroundColorIndex]);
		render(glContext);
	});

	document.getElementById("activatePointMode").addEventListener("click", function () {
		drawingMode = 0;
	});

	document.getElementById("activateTriangleMode").addEventListener("click", function () {
		drawingMode = 1;
		triangleCounter = 0;
	});
};

function render(glContext) {
	glContext.clear(glContext.COLOR_BUFFER_BIT);

	let count = 0;
	let lastIndex = drawnPoints[0];

	for (let i = 0; i < drawnPoints.length; i++) {
		if (drawnPoints[i] === lastIndex) {
			lastIndex = drawnPoints[i] + 1;
			count++;
		} else {
			glContext.drawArrays(glContext.POINTS, drawnPoints[i - count], count);
			lastIndex = drawnPoints[i] + 1;
			count = 1;
		}
		if (i === drawnPoints.length - 1) glContext.drawArrays(glContext.POINTS, drawnPoints[i - count], count);
	}

	count = 0;
	lastIndex = drawnTriangles[0];

	for (let i = 0; i < drawnTriangles.length; i++) {
		if (drawnTriangles[i] === lastIndex) {
			lastIndex = drawnTriangles[i] + 3;
			count++;
		} else {
			glContext.drawArrays(glContext.TRIANGLES, drawnTriangles[i - count], count * 3);
			lastIndex = drawnTriangles[i] + 3;
			count = 1;
		}
		if (i === drawnTriangles.length - 1) glContext.drawArrays(glContext.TRIANGLES, drawnTriangles[i - count], count * 3);
	}
}
