// Global arrays to store points and shapes
let shapePoints = [];
let shapeTriangles = [];
let shapeCircles = [];
const circleSegments = 100;

window.onload = function () {
	let canvas = document.getElementById("webglCanvas");
	let gl = WebGLUtils.setupWebGL(canvas);
	const MAX_VERTICES = 10000;
	let currentIndex = 0;
	let triangleCounter = 0;

	let colorOptions = [
		vec4(0.0, 0.0, 0.0, 1.0), // black
		vec4(1.0, 0.0, 0.0, 1.0), // red
		vec4(1.0, 1.0, 0.0, 1.0), // yellow
		vec4(0.0, 1.0, 0.0, 1.0), // green
		vec4(0.0, 0.0, 1.0, 1.0), // blue
		vec4(1.0, 0.0, 1.0, 1.0), // magenta
		vec4(0.0, 1.0, 1.0, 1.0), // cyan
		vec4(1.0, 1.0, 1.0, 1.0), // white
		vec4(0.3921, 0.5843, 0.9294, 1.0), // cornflower
	];
	let selectedColorIndex = 0;
	let bgColorIndex = 8;

	let mode = 0; // 0 = points, 1 = triangles, 2 = circles

	// Set initial clear color to cornflower
	gl.clearColor(...colorOptions[bgColorIndex]);

	const program = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(program);

	// Set up canvas buffer
	let vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, MAX_VERTICES * sizeof['vec2'], gl.STATIC_DRAW);

	let positionAttribute = gl.getAttribLocation(program, "position");
	gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(positionAttribute);

	// Color buffer
	let colorBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, MAX_VERTICES * sizeof['vec4'], gl.STATIC_DRAW);

	let colorAttribute = gl.getAttribLocation(program, "color");
	gl.vertexAttribPointer(colorAttribute, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(colorAttribute);

	// Render function call
	render(gl);

	let mousePos = vec2(0.0, 0.0);

	// Event listeners
	canvas.addEventListener("click", function (event) {
		let rect = event.target.getBoundingClientRect();
		mousePos = vec2(
			2 * (event.clientX - rect.left) / canvas.width - 1,
			2 * (canvas.height - event.clientY + rect.top - 1) / canvas.height - 1
		);

		gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
		if (mode === 1 && triangleCounter === 2) {
			shapePoints.pop();
			shapeTriangles.push(shapePoints.pop());
			triangleCounter = 0;
		} else {
			shapePoints.push(currentIndex);
			if (mode === 1) triangleCounter++;
		}
		gl.bufferSubData(gl.ARRAY_BUFFER, currentIndex * sizeof['vec2'], flatten(mousePos));
		gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
		gl.bufferSubData(gl.ARRAY_BUFFER, currentIndex * sizeof['vec4'], flatten(colorOptions[selectedColorIndex]));
		currentIndex++;
		currentIndex %= MAX_VERTICES;
		render(gl);
	});

	document.getElementById("colorSelect").addEventListener("change", function () {
		selectedColorIndex = this.selectedIndex;
	});

	document.getElementById("clearColor").addEventListener("change", function () {
		bgColorIndex = this.selectedIndex;
	});

	document.getElementById("clearCanvasBtn").addEventListener("click", function () {
		shapePoints = [];
		shapeTriangles = [];
		shapeCircles = [];
		currentIndex = 0;
		gl.clearColor(...colorOptions[bgColorIndex]);
		render(gl);
	});

	document.getElementById("drawPointMode").addEventListener("click", function () {
		mode = 0;
	});

	document.getElementById("drawTriangleMode").addEventListener("click", function () {
		mode = 1;
		triangleCounter = 0;
	});

	document.getElementById("drawCircleMode").addEventListener("click", function () {
		mode = 2;
	});
}

// Render function
function render(gl) {
	gl.clear(gl.COLOR_BUFFER_BIT);

	// Draw points
	for (let i = 0; i < shapePoints.length; i++) {
		gl.drawArrays(gl.POINTS, shapePoints[i], 1);
	}

	// Draw triangles
	for (let i = 0; i < shapeTriangles.length; i++) {
		gl.drawArrays(gl.TRIANGLES, shapeTriangles[i], 3);
	}

	// Draw circles
	for (let i = 0; i < shapeCircles.length; i++) {
		gl.drawArrays(gl.TRIANGLE_FAN, shapeCircles[i], circleSegments + 2);
	}
}
