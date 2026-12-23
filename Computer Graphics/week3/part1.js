window.onload = function initialize() {
	const canvas = document.getElementById("webgl-canvas");
	const gl = WebGLUtils.setupWebGL(canvas);
	gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);
	const numVertices = 24;

	const faceIndices = [
		1, 0, 3, 3, 2, 1,
		2, 3, 7, 7, 6, 2,
		3, 0, 4, 4, 7, 3,
		6, 5, 1, 1, 2, 6,
		4, 5, 6, 6, 7, 4,
		5, 4, 0, 0, 1, 5
	];

	const edgeIndices = [
		0, 1, 1, 2, 2, 3, 3, 0,
		4, 5, 5, 6, 6, 7, 7, 4,
		0, 4, 1, 5, 2, 6, 3, 7
	];

	const vertexPositions = [
		vec4(-0.5, -0.5, 0.5, 1.0),
		vec4(-0.5, 0.5, 0.5, 1.0),
		vec4(0.5, 0.5, 0.5, 1.0),
		vec4(0.5, -0.5, 0.5, 1.0),
		vec4(-0.5, -0.5, -0.5, 1.0),
		vec4(-0.5, 0.5, -0.5, 1.0),
		vec4(0.5, 0.5, -0.5, 1.0),
		vec4(0.5, -0.5, -0.5, 1.0)
	];

	const vertexColors = [
		vec4(1.0, 1.0, 1.0, 1.0), // white
		vec4(0.0, 1.0, 0.0, 1.0), // green
		vec4(0.0, 0.0, 1.0, 1.0), // blue
		vec4(0.0, 1.0, 1.0, 1.0), // cyan
		vec4(1.0, 0.0, 1.0, 1.0), // magenta
		vec4(0.0, 0.0, 0.0, 1.0), // black
		vec4(1.0, 0.0, 0.0, 1.0), // red
		vec4(1.0, 0.5843, 0.0, 1.0) // orange (fixed yellow color typo)
	];

	const translationMat = translate(0.5, 0.5, 0.5);
	const viewMat = lookAt(vec3(0.5, 0.5, 0.5), vec3(1, 1, 1), vec3(0, 1, 0));

	gl.enable(gl.DEPTH_TEST);

	// Initialize shaders
	const shaderProgram = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(shaderProgram);

	// Apply translation matrix
	const transLocation = gl.getUniformLocation(shaderProgram, "translationMatrix");
	gl.uniformMatrix4fv(transLocation, false, flatten(translationMat));

	// Apply view matrix
	const viewLocation = gl.getUniformLocation(shaderProgram, "viewMatrix");
	gl.uniformMatrix4fv(viewLocation, false, flatten(viewMat));

	// Load vertex positions
	const vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(vertexPositions), gl.STATIC_DRAW);

	const posAttrib = gl.getAttribLocation(shaderProgram, "positionAttribute");
	gl.vertexAttribPointer(posAttrib, 4, gl.FLOAT, false
