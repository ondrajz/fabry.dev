const vertices = [
  {
    id: 'profile', label: 'Ondrej Fabry', type: 'Profile', index: '00',
    wide: [706, 397], compact: [191, 190]
  },
  {
    id: 'about', label: 'About me', type: 'Bio', index: '06',
    wide: [490, 370], compact: [44, 132],
    icon: 'M4-5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM-8 8V7a8 6 0 0 1 16 0v1'
  },
  {
    id: 'go', label: 'Go', type: 'Language', index: '01',
    wide: [592, 161], compact: [96, 106],
    icon: 'm-5-5-5 5 5 5m10-10 5 5-5 5M2-7-2 7'
  },
  {
    id: 'govpp', label: 'GoVPP', type: 'Control plane', index: '02',
    wide: [1108, 236], compact: [310, 133],
    icon: 'm-9-4 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5'
  },
  {
    id: 'go-callvis', label: 'go-callvis', type: 'Open source', index: '03',
    wide: [1094, 557], compact: [302, 287],
    icon: 'M-5 0h5m0 0 4-5h3M0 0l4 5h3M-8-2h3v4h-3zm15-5h3v4H7zm0 10h3v4H7z'
  },
  {
    id: 'contact', label: 'Contact', type: 'Profiles', index: '04',
    wide: [598, 639], compact: [97, 311],
    icon: 'M-8-5H8V5H-8zm0 0 8 6 8-6'
  },
  {
    id: 'meter', label: 'Meter', type: 'Current role', index: '05',
    wide: [869, 262], compact: [76, 207],
    icon: 'M-8 6V-6l8 7 8-7V6'
  },
  { id: 'tooling', label: 'Developer tooling', wide: [1283, 492], compact: [394, 381], align: 'end' },
  { id: 'control', label: 'Control planes', wide: [830, 88], compact: [190, 46] },
  { id: 'vpp', label: 'VPP', wide: [1240, 120], compact: [372, 70], align: 'end' },
  { id: 'fdio', label: 'FD.io', wide: [1310, 368], compact: [379, 203], align: 'end' },
  { id: 'source', label: 'Open source', wide: [956, 422], compact: [285, 233] },
  { id: 'calls', label: 'Call graph', wide: [1290, 655], compact: [384, 342], align: 'end' },
  { id: 'github', label: 'GitHub', wide: [873, 728], compact: [210, 376] },
  { id: 'linkedin', label: 'LinkedIn', wide: [443, 721], compact: [47, 372] }
];

const links = [
  ['profile', 'go', -17],
  ['profile', 'govpp', -43],
  ['profile', 'go-callvis', -14],
  ['profile', 'contact', 18],
  ['profile', 'meter', -16],
  ['profile', 'about', -10],
  ['go', 'control', -16],
  ['go', 'govpp', 24],
  ['govpp', 'control', 17],
  ['govpp', 'vpp', -16],
  ['govpp', 'fdio', 9],
  ['govpp', 'source', -13],
  ['go-callvis', 'source', 16],
  ['go-callvis', 'tooling', 12],
  ['go-callvis', 'calls', -18],
  ['go-callvis', 'github', -9],
  ['contact', 'github', -24],
  ['contact', 'linkedin', 12]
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
