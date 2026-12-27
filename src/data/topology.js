const vertices = [
  {
    id: 'profile', label: 'Ondrej Fabry', type: 'Profile', index: '00',
    wide: [869, 382], compact: [210, 187]
  },
  {
    id: 'about', label: 'About me', type: 'Bio', index: '06',
    wide: [589, 370], compact: [83, 178],
    icon: 'M4-5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM-8 8V7a8 6 0 0 1 16 0v1'
  },
  {
    id: 'go', label: 'Go', type: 'Language', index: '01',
    wide: [704, 169], compact: [143, 86],
    icon: 'm-5-5-5 5 5 5m10-10 5 5-5 5M2-7-2 7'
  },
  {
    id: 'govpp', label: 'GoVPP', type: 'Control plane', index: '02',
    wide: [1035, 166], compact: [270, 82],
    icon: 'm-9-4 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5'
  },
  {
    id: 'go-callvis', label: 'go-callvis', type: 'Open source', index: '03',
    wide: [1146, 385], compact: [332, 190],
    icon: 'M-5 0h5m0 0 4-5h3M0 0l4 5h3M-8-2h3v4h-3zm15-5h3v4H7zm0 10h3v4H7z'
  },
  {
    id: 'contact', label: 'Contact', type: 'Profiles', index: '04',
    wide: [1031, 598], compact: [272, 292],
    icon: 'M-8-5H8V5H-8zm0 0 8 6 8-6'
  },
  {
    id: 'meter', label: 'Meter', type: 'Current role', index: '05',
    wide: [708, 598], compact: [146, 289],
    icon: 'M-8 6V-6l8 7 8-7V6'
  },
  { id: 'tooling', label: 'Developer tooling', wide: [1312, 352], compact: [397, 173], align: 'end', compactLabel: [0, -9] },
  { id: 'control', label: 'Control planes', wide: [858, 95], compact: [197, 38] },
  { id: 'vpp', label: 'VPP', wide: [1190, 96], compact: [349, 42], align: 'end' },
  { id: 'fdio', label: 'FD.io', wide: [1260, 193], compact: [386, 92], align: 'end' },
  { id: 'source', label: 'Open source', wide: [1137, 276], compact: [307, 146], align: 'end' },
  { id: 'calls', label: 'Call graph', wide: [1290, 495], compact: [392, 251], align: 'end', compactLabel: [-2, 22] },
  { id: 'github', label: 'GitHub', wide: [1224, 584], compact: [386, 331], align: 'end', compactLabel: [0, 21] },
  { id: 'linkedin', label: 'LinkedIn', wide: [756, 715], compact: [108, 372], align: 'end' }
];

const links = [
  ['profile', 'go', -9],
  ['profile', 'govpp', -66],
  ['profile', 'go-callvis', -14],
  ['profile', 'contact', -24],
  ['profile', 'meter', 24],
  ['profile', 'about', -10],
  ['go', 'control', -16],
  ['go', 'govpp', 24],
  ['govpp', 'control', 17],
  ['govpp', 'vpp', -16],
  ['govpp', 'fdio', 9],
  ['govpp', 'source', -52],
  ['go-callvis', 'source', 16],
  ['go-callvis', 'tooling', 12],
  ['go-callvis', 'calls', -53],
  ['go-callvis', 'github', -48],
  ['contact', 'github', 10],
  ['contact', 'linkedin', -20]
];

function makeLayout(name, viewBox) {
  const points = vertices.map(vertex => ({ ...vertex, x: vertex[name][0], y: vertex[name][1] }));
  const positions = new Map(points.map(point => [point.id, point]));
  const edges = links.map(([from, to, bend]) => {
    const start = positions.get(from);
    const end = positions.get(to);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const curvature = name === 'compact' ? bend * .48 : bend;
    const x = Math.round((start.x + end.x) / 2 - dy * curvature / length);
    const y = Math.round((start.y + end.y) / 2 + dx * curvature / length);
    return { from, to, path: `M${start.x} ${start.y}Q${x} ${y} ${end.x} ${end.y}` };
  });
  return {
    name,
    viewBox,
    edges,
    nodes: points.filter(point => point.type),
    satellites: points.filter(point => !point.type)
  };
}

module.exports = [
  makeLayout('wide', '388 42 962 712'),
  makeLayout('compact', '0 0 420 407')
];
