var vertexA = vec4(0.0, 0.0, 1.0, 1);
var vertexB = vec4(0.0, 0.942809, -0.333333, 1);
var vertexC = vec4(-0.816497, -0.471405, -0.333333, 1);
var vertexD = vec4(0.816497, -0.471405, -0.333333, 1);

var verticesArray = [];
var subdivisionCount = 5;

window.onload = function initialize() {
	var canvas = document.getElementById("webgl-canvas");
	var gl = WebGLUtils.setupWebGL(canvas);
	gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);

	var viewMatrix = lookAt(vec3(0.5, 0.5, 7), vec3(0, 0, 0), vec3(0, 1, 0));
	var projectionMatrix = perspective(45, 1, 0.1, 100);

	gl.enable(gl.DEPTH_TEST);
	gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(gl.program);

	gl.vertexBuffer = null;
	initializeSphere(gl, subdivisionCount);

	var uViewMatrix = gl.getUniformLocation(gl.program, "uViewMatrix");
	gl.uniformMatrix4fv(uViewMatrix, false, flatten(viewMatrix));

	var uProjectionMatrix = gl.getUniformLocation(gl.program, "uProjectionMatrix");
	gl.uniformMatrix4fv(uProjectionMatrix, false, flatten(projectionMatrix));

	document.getElementById("increaseSubdivision").addEventListener("click", function () {
		subdivisionCount++;
		verticesArray = [];
		initializeSphere(gl, subdivisionCount);
		render(gl);
	});

	document.getElementById("decreaseSubdivision").addEventListener("click", function () {
		if (subdivisionCount > 0) {
			subdivisionCount--;
			verticesArray = [];
			initializeSphere(gl, subdivisionCount);
			render(gl);
		}
	});

	render(gl);
}

function render(gl) {
	gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
	gl.drawArrays(gl.TRIANGLES, 0, verticesArray.length);
}

function initializeSphere(gl, subdivisionCount) {
	createTetrahedron(vertexA, vertexB, vertexC, vertexD, subdivisionCount);

	gl.deleteBuffer(gl.vertexBuffer);
	gl.vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(verticesArray), gl.STATIC_DRAW);

	var aVertexPosition = gl.getAttribLocation(gl.program, "aVertexPosition");
	gl.vertexAttribPointer(aVertexPosition, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(aVertexPosition);
}

function createTetrahedron(a, b, c, d, n) {
	subdivideTriangle(a, b, c, n);
	subdivideTriangle(d, c, b, n);
	subdivideTriangle(a, d, b, n);
	subdivideTriangle(a, c, d, n);
}

function subdivideTriangle(a, b, c, count) {
	if (count > 0) {
		var ab = normalize(mix(a, b, 0.5), true);
		var ac = normalize(mix(a, c, 0.5), true);
		var bc = normalize(mix(b, c, 0.5), true);
		subdivideTriangle(a, ab, ac, count - 1);
		subdivideTriangle(ab, b, bc, count - 1);
		subdivideTriangle(bc, c, ac, count - 1);
		subdivideTriangle(ab, bc, ac, count - 1);
	} else {
		addTriangle(a, b, c);
	}
}

function addTriangle(a, b, c) {
	verticesArray.push(a, b, c);
}
