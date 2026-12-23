# Computer Graphics – WebGL Coursework and 3D Rendering Projects

A collection of browser-based computer graphics exercises and project work implemented with **JavaScript, HTML, and WebGL**. The repository explores fundamental real-time graphics techniques, progressing from basic geometry and transformations to textured 3D models, lighting, shadows, and interactive rendering.

The main coursework is organized into weekly exercises, with a separate project directory containing four project iterations and a written report.

## Overview

The repository includes:

- Weekly WebGL exercises with individual HTML pages and JavaScript implementations.
- 2D and 3D geometry rendered through the WebGL graphics pipeline.
- Vector and matrix transformations, camera positioning, and perspective projection.
- Texture mapping and cube-map environment textures.
- Lighting and material properties.
- OBJ model loading and rendering.
- Animated and interactive 3D scenes.
- Shadow mapping and reflection-related rendering techniques in the main project.
- A final project report and supporting assets.

## Main Project

The `Computer Graphics/Project/` directory contains four iterations of the project, named `02561_Project_P1` through `02561_Project_P4`. Each iteration has an HTML page and a corresponding JavaScript implementation.

The project renders a 3D teapot model in an interactive scene. The implementation includes:

- Loading a teapot mesh from an OBJ file.
- Perspective projection and camera/view transformations.
- Diffuse, ambient, and specular lighting parameters.
- A textured marble surface.
- An animated light source and interactive scene controls.
- A shadow-map rendering pass using a framebuffer texture.
- A later project iteration that enables stencil-buffer support for additional rendering effects.
- A continuously updated render loop.

The project directory also contains the teapot model assets, a marble texture image, and the PDF project specification/report materials.

### Project files

| File | Description |
| --- | --- |
| `02561_Project_P1.html` / `.js` | First project iteration |
| `02561_Project_P2.html` / `.js` | Second project iteration |
| `02561_Project_P3.html` / `.js` | Third project iteration |
| `02561_Project_P4.html` / `.js` | Fourth project iteration |
| `teapot/` | OBJ model and associated model assets |
| `xamp23.png` | Marble texture used by the scene |
| `02561_E21_P1.pdf` | Project specification/reference document |
| `Computer Grapchics Project Report.pdf` | Project report |

## Weekly Exercises

The `Computer Graphics/` directory contains `week1` through `week10`. Most exercises are provided as paired HTML and JavaScript files, allowing individual tasks to be opened and tested separately.

Across the weekly material, the source code demonstrates topics such as:

- WebGL context setup, shader programs, and drawing primitives.
- Vertex attributes, buffers, and geometric construction.
- 2D and 3D transformations, including translation and rotation.
- View and perspective matrices.
- Camera positioning and object manipulation.
- Lighting, normals, and material shading.
- Texture coordinates and 2D texture mapping.
- Cube-map textures and environment mapping.
- OBJ mesh loading and 3D model rendering.
- Interactive controls, animation, and advanced scene rendering.

Some weeks also include worksheet PDFs, response files, model assets, textures, and reference images.

## Technology Stack

- **JavaScript** — graphics logic, scene setup, interaction, and animation.
- **HTML** — individual exercise pages and WebGL canvases.
- **WebGL** — browser-based GPU rendering.
- **GLSL** — vertex and fragment shaders embedded in the HTML exercise pages.
- **MV.js** — vector and matrix utilities used by the coursework.
- **webgl-utils.js** — WebGL context and utility functions.
- **initShaders.js / initShaders2.js** — shader initialization helpers.
- **OBJParser.js** — OBJ model parsing.
- **OBJ assets and image textures** — external geometry and texture resources.

The repository does not define a Node.js package or build pipeline. The exercises are designed to run in a browser.

## Repository Structure

```text
Computer-Graphics-/
└── Computer Graphics/
    ├── Common/
    │   ├── MV.js
    │   ├── OBJParser.js
    │   ├── initShaders.js
    │   ├── initShaders2.js
    │   ├── webgl-utils.js
    │   └── README.txt
    ├── Project/
    │   ├── 02561_Project_P1.html
    │   ├── 02561_Project_P1.js
    │   ├── 02561_Project_P2.html
    │   ├── 02561_Project_P2.js
    │   ├── 02561_Project_P3.html
    │   ├── 02561_Project_P3.js
    │   ├── 02561_Project_P4.html
    │   ├── 02561_Project_P4.js
    │   ├── teapot/
    │   └── project assets and report PDFs
    ├── week1/
    ├── week2/
    ├── week3/
    ├── week4/
    ├── week5/
    ├── week6/
    ├── week7/
    ├── week8/
    ├── week9/
    └── week10/
```

## Getting Started

### Requirements

- A modern web browser with WebGL support enabled.
- A local HTTP server for exercises that load external model or texture files.
- No package installation is required for the basic coursework utilities included in the repository.

### 1. Clone the repository

```bash
git clone https://github.com/Ren2212/Computer-Graphics-.git
cd Computer-Graphics-
```

### 2. Start a local web server

Because some exercises load OBJ models, textures, and other resources using browser requests, opening the HTML files directly with a `file://` URL may not work. Serve the repository over HTTP instead.

For example, with Python installed:

```bash
cd "Computer Graphics"
python -m http.server 8000
```

### 3. Open an exercise

Open the relevant page in your browser, for example:

```text
http://localhost:8000/week1/part1.html
```

Each week contains its own HTML exercise pages. Choose the relevant `partN.html` file for the exercise you want to run.

### 4. Run the main project

For the first project iteration, open:

```text
http://localhost:8000/Project/02561_Project_P1.html
```

The other iterations can be opened by changing the filename to `02561_Project_P2.html`, `02561_Project_P3.html`, or `02561_Project_P4.html`.

Keep the relative directory structure intact. The pages expect shared utilities, model files, and textures to be available at their referenced paths.

## Shared Graphics Utilities

The `Common/` folder provides reusable support code:

- **MV.js** — vector, matrix, and transformation operations used throughout the exercises.
- **webgl-utils.js** — helpers for initializing and working with WebGL.
- **initShaders.js** — shader initialization from shader source embedded in HTML.
- **initShaders2.js** — alternative shader initialization helper for external shader files.
- **OBJParser.js** — loads and parses OBJ geometry and associated material information.

These shared files are used by multiple weekly exercises and project iterations.

## Troubleshooting

- **Blank canvas:** Check the browser developer console for WebGL initialization errors or shader compilation messages. Confirm that WebGL is enabled in the browser.
- **Model or texture not appearing:** Run the project through a local HTTP server and verify that the referenced asset paths are correct.
- **Missing OBJ or material files:** Keep the `teapot/` directory and its contents in place relative to the HTML/JavaScript files.
- **Wrong exercise page:** Each task is a separate HTML page; open the matching `partN.html` file.
- **Browser compatibility:** Use a current browser with WebGL support and hardware acceleration enabled where available.

## Notes

This repository is a collection of coursework exercises and project iterations, not a single packaged application. Some exercises may be standalone demonstrations, while others depend on shared utilities or assets. The four main project versions are retained to show the progression of the implementation.

## License

No license is currently specified in the repository. Unless a license is added, the project remains subject to the applicable default copyright rules.
