var vertexA = vec4(0.0, 0.0, 1.0, 1);
var vertexB = vec4(0.0, 0.942809, -0.333333, 1);
var vertexC = vec4(-0.816497, -0.471405, -0.333333, 1);
var vertexD = vec4(0.816497, -0.471405, -0.333333, 1);

var vertexArray = [];
var subdivsCount = 5;

window.onload = function initialize() {
	var canvas = document.getElementById("webgl-canvas");
	var gl = WebGLUtils.setupWebGL(canvas);
	gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);

	var viewMatrix = lookAt(vec3(0.0, 0.0, 5), vec3(0, 0, 0), vec3(0, 1, 0));
	var projectionMatrix = perspective(45, 1, 0.1, 100);

	gl.enable(gl.DEPTH_TEST);
	gl.enable(gl.CULL_FACE);
	gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(gl.program);

	initializeTetrahedron(gl, subdivsCount);

	var uMatrixView = gl.getUniformLocation(gl.program, "uMatrixView");
	gl.uniformMatrix4fv(uMatrixView, false, flatten(viewMatrix));

	var uMatrixPerspective = gl.getUniformLocation(gl.program, "uMatrixPerspective");
	gl.uniformMatrix4fv(uMatrixPerspective, false, flatten(projectionMatrix));

	document.getElementById("increaseSubd").addEventListener("click", function () {
		subdivsCount++;
		vertexArray = [];
		initializeTetrahedron(gl, subdivsCount);
		render(gl);
	});

	document.getElementById("reduceSubd").addEventListener("click", function () {
		if (subdivsCount > 0) {
			subdivsCount--;
			vertexArray = [];
			initializeTetrahedron(gl, subdivsCount);
			render(gl);
		}
	});

	render(gl);
}

function render(gl) {
	gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
	gl.drawArrays(gl.TRIANGLES, 0, vertexArray.length);
}

function initializeTetrahedron(gl, subdivsCount) {
	createTetrahedron(vertexA, vertexB, vertexC, vertexD, subdivsCount);

	gl.deleteBuffer(gl.vertexBuffer);
	gl.vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(vertexArray), gl.STATIC_DRAW);

	var aVertexPosition = gl.getAttribLocation(gl.program, "aVertexPosition");
	gl.vertexAttribPointer(aVertexPosition, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(aVertexPosition);

	var colorsArray = vertexArray.map(v => vec4(0.5 * v[0] + 0.5, 0.5 * v[1] + 0.5, 0.5 * v[2] + 0.5, 0.5 * v[3] + 0.5));
	var colorBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(colorsArray), gl.STATIC_DRAW);

	var aVertexColor = gl.getAttribLocation(gl.program, "aVertexColor");
	gl.vertexAttribPointer(aVertexColor, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(aVertexColor);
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
	vertexArray.push(a, b, c);
}
