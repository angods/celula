// Único punto de entrada al motor. Se empaqueta para que también funcione con file://.
import {
  REVISION, ACESFilmicToneMapping, AdditiveBlending, BackSide, BufferAttribute,
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, Euler, ExtrudeGeometry, Float32BufferAttribute,
  FrontSide, Group, HemisphereLight, IcosahedronGeometry,
  InstancedBufferAttribute, InstancedMesh, LatheGeometry, MathUtils, Matrix4,
  Mesh, MeshPhysicalMaterial, MeshStandardMaterial, OctahedronGeometry,
  PMREMGenerator, Path, PerspectiveCamera, Plane, PointLight, Points, Quaternion,
  Raycaster, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector2, Vector3, Vector4,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

window.THREE = {
  REVISION, ACESFilmicToneMapping, AdditiveBlending, BackSide, BufferAttribute,
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, Euler, ExtrudeGeometry, Float32BufferAttribute,
  FrontSide, Group, HemisphereLight, IcosahedronGeometry,
  InstancedBufferAttribute, InstancedMesh, LatheGeometry, MathUtils, Matrix4,
  Mesh, MeshPhysicalMaterial, MeshStandardMaterial, OctahedronGeometry,
  PMREMGenerator, Path, PerspectiveCamera, Plane, PointLight, Points, Quaternion,
  Raycaster, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector2, Vector3, Vector4,
  WebGLRenderer,
};
window.THREE_ADDONS = {
  OrbitControls, RoomEnvironment, mergeGeometries, mergeVertices,
};
