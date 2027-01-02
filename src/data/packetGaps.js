const milestones = [
  ['Sender write', 'sent'], ['Router ingress', 'ingress'],
  ['FIB lookup', 'lookup'], ['TX dispatch', 'tx'], ['Receiver', 'receiver']
];

const captures = [
  {
    id: 'mid-pause-v3', label: 'Halfway · traced', trial: 8, dir: 'traced/01-v3',
    request: 4989657, reply: 5217195,
    packets: [
      [14, 'A', -2263207, -2251632, 9427349, 1164489000, 1164495000],
      [15, 'A', -1136595, -1122696, 9429189, 1164489000, 1164495000],
      [16, 'A', -16254, 0, 12412962, 1167492000, 1167497000],
      [17, 'B', 9983943, 9999077, 11411289, 1175482000, 1175488000]
    ]
  },
  {
    id: 'immediate-v3', label: 'Immediate · V3', trial: 2, dir: 'example/01-v3',
    request: 34913, reply: 263434,
    packets: [
      [14, 'A', -2164779, -2154247, 8415483],
      [15, 'B', -1164596, -1154062, 1424592],
      [16, 'B', -16784, 0, 1450973],
      [17, 'B', 9983394, 10000655, 11421845]
    ]
  },
  {
    id: 'immediate-v2', label: 'Immediate · V2', trial: 2, dir: 'example/02-v2',
    request: 31420, reply: 266637,
    packets: [
      [14, 'A', -2297332, -2278591, 7790210],
      [15, 'A', -1126431, -1115116, 8958802],
      [16, 'A', -10654, 0, 10066120],
      [17, 'B', 10082114, 10096632, 11176288]
    ]
  }
];

function milliseconds(ns, signed = false) {
  const prefix = ns < 0 ? '−' : signed && ns > 0 ? '+' : '';
  return prefix + (Math.abs(ns) / 1e6).toFixed(3);
}

function pair(older, newer, label, id) {
  const rows = milestones.flatMap(([name, key]) => {
    if (older[key] === undefined || newer[key] === undefined) return [];
    const delta = newer[key] - older[key];
    return [{ name, gap: milliseconds(delta, true), reversed: delta < 0, width: Math.abs(delta) / 240000 }];
  });
  const arrivalGap = newer.receiver - older.receiver;
  const measuredLookup = older.tx !== undefined && newer.tx !== undefined;
  const beforePaths = measuredLookup ? newer.tx - older.tx : newer.ingress - older.ingress;
  return {
    id, label, rows, older, newer,
    reversed: arrivalGap < 0,
    first: arrivalGap < 0 ? newer.seq : older.seq,
    margin: milliseconds(Math.abs(arrivalGap)),
    budget: id === 'sender' ? null : {
      point: measuredLookup ? 'TX dispatch' : 'router ingress',
      gap: milliseconds(beforePaths),
      excess: milliseconds(beforePaths - arrivalGap),
      arrival: milliseconds(arrivalGap)
    }
  };
}

module.exports = captures.map(capture => {
  // PCAP and API times use ingress of 16 as zero. VPP dispatch times use its own clock.
  const packets = capture.packets.map(([seq, path, sent, ingress, receiver, lookup, tx]) => (
    { seq, path, sent, ingress, receiver, lookup, tx }
  ));
  const [before, after] = packets.slice(-2);
  const firstB = packets.findIndex(packet => packet.path === 'B');
  const boundary = pair(packets[firstB - 1], packets[firstB], 'A→B pair', 'boundary');
  return {
    id: capture.id, label: capture.label, trial: capture.trial, dir: capture.dir,
    request: milliseconds(capture.request, true), reply: milliseconds(capture.reply, true),
    pairs: firstB === packets.length - 1 ? [{ ...boundary, label: 'Sender pair and A→B pair' }]
      : [pair(before, after, 'Sender pair', 'sender'), boundary],
    packets: packets.map(packet => ({
      ...packet, sent: milliseconds(packet.sent, true), ingress: milliseconds(packet.ingress, true),
      receiver: milliseconds(packet.receiver, true)
    }))
  };
});
