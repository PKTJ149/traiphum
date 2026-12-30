"""Turns a downloaded .glb statue into a small file the game can build from.

  python3 tools/statue.py info  model.glb                         list the pieces and textures inside
  python3 tools/statue.py make  model.glb out.js [options]        write the statue

The bumps of the normal map and the shadows in the folds are moved from the textures into the corners of the mesh,
so the game needs no pictures for it and can dress the statue in its own marble.
"""
import argparse, base64, io, json, struct, sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = 300_000_000
KIND = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(self, path):
        raw = open(path, 'rb').read()
        if raw[:4] != b'glTF': sys.exit('This is not a .glb file')
        at, self.bin = 12, b''
        while at < len(raw):
            n, kind = struct.unpack_from('<II', raw, at); body = raw[at + 8:at + 8 + n]; at += 8 + n
            if kind == 0x4E4F534A: self.doc = json.loads(body)
            elif kind == 0x004E4942: self.bin = body
        bad = [x for x in self.doc.get('extensionsRequired', []) if 'draco' in x or 'meshopt' in x]
        if bad: sys.exit(f'Compressed with {bad}: unpack it first')

    def view(self, i):
        v = self.doc['bufferViews'][i]; a = v.get('byteOffset', 0); return self.bin[a:a + v['byteLength']], v.get('byteStride')

    def array(self, i):
        a = self.doc['accessors'][i]; t, w = np.dtype(KIND[a['componentType']]), WIDE[a['type']]; raw, stride = self.view(a['bufferView'])
        step, off = stride or t.itemsize * w, a.get('byteOffset', 0)
        out = np.ndarray((a['count'], w), t, raw, off, (step, t.itemsize)).copy()
        if a.get('normalized'): out = out.astype(np.float32) / np.iinfo(t).max
        return out

    def picture(self, texture):
        if texture is None: return None
        img = self.doc['images'][self.doc['textures'][texture['index']]['source']]
        return np.asarray(Image.open(io.BytesIO(self.view(img['bufferView'])[0])).convert('RGB'), np.float32) / 255

    def pieces(self):
        d, out = self.doc, []
        def local(n):
            if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
            m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
            m[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(n.get('scale', [1, 1, 1]))
            m[:3, 3] = n.get('translation', [0, 0, 0]); return m
        def walk(i, m):
            n = d['nodes'][i]; m = m @ local(n)
            if 'mesh' in n:
                for p in d['meshes'][n['mesh']]['primitives']:
                    A = p['attributes']; P = self.array(A['POSITION']) @ m[:3, :3].T + m[:3, 3]; N = self.array(A['NORMAL']) @ np.linalg.inv(m[:3, :3]) if 'NORMAL' in A else None
                    I = self.array(p['indices']).reshape(-1, 3).astype(np.int64) if 'indices' in p else np.arange(len(P)).reshape(-1, 3)
                    if np.linalg.det(m[:3, :3]) < 0: I = I[:, ::-1]
                    out.append(dict(name=n.get('name', '') + '/' + d['meshes'][n['mesh']].get('name', ''), P=P, N=N, UV=self.array(A['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in A else None, I=I, mat=p.get('material')))
            for c in n.get('children', []): walk(c, m)
        for r in d['scenes'][d.get('scene', 0)]['nodes']: walk(r, np.eye(4))
        return out


unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def sample(img, uv):  # smooth lookup, repeating at the edges
    h, w = img.shape[:2]; x, y = uv[:, 0] * w - 0.5, uv[:, 1] * h - 0.5; x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
    at = lambda a, b: img[b % h, a % w]
    return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy


def shrink(img, side):  # a softer picture, so that one corner stands for the patch round it
    s = side / max(img.shape[:2])
    return img if s >= 1 else np.asarray(Image.fromarray((img * 255).astype(np.uint8)).resize((max(1, int(img.shape[1] * s)), max(1, int(img.shape[0] * s))), Image.BOX), np.float32) / 255


def smooth_normals(P, I):
    _, same = np.unique(np.round(P / (np.ptp(P, 0).max() * 1e-5)).astype(np.int64), axis=0, return_inverse=True); same = same.ravel()
    f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n = np.zeros((same.max() + 1, 3))
    for k in range(3): np.add.at(n, same[I[:, k]], f)
    return unit(n[same])


def finer(P, N, UV, I):  # cuts every triangle into four, bending a little with the roundness of the surface
    E = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); key, back = np.unique(E[:, 0] * len(P) + E[:, 1], return_inverse=True); a, b = key // len(P), key % len(P); x, y, z = back.ravel().reshape(3, -1) + len(P); i, j, k = I.T
    mp = (P[a] + P[b]) / 2; lift = lambda q: ((P[q] - mp) * N[q]).sum(1, keepdims=True) * N[q]; mp = mp + (lift(a) + lift(b)) * 0.25
    return np.concatenate([P, mp]), np.concatenate([N, unit(N[a] + N[b])]), np.concatenate([UV, (UV[a] + UV[b]) / 2]), np.concatenate([np.stack(t, 1) for t in ((i, x, z), (x, j, y), (z, y, k), (x, y, z))])


def shade(P, N, I, reach):  # corners in a fold have a lot of surface close in front of them: count it on a coarse grid
    out = np.ones(len(P)); w = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2; mid = P[I].mean(1)
    for r, k in ((reach * 0.4, 0.45), (reach, 0.6)):
        cell = r / 2; lo = P.min(0) - r * 3; dim = np.ceil((np.ptp(P, 0) + r * 6) / cell).astype(int) + 1; at = lambda X: np.ravel_multi_index(np.clip(((X - lo) / cell).astype(int), 0, dim - 1).T, dim)
        grid = np.bincount(at(mid), w, dim.prod()).reshape(dim)
        for ax in range(3): grid = (np.roll(grid, 1, ax) + 2 * grid + np.roll(grid, -1, ax)) / 4
        near = grid.ravel()[at(P + N * r * 1.25)] / cell ** 2; out *= 1 - k * np.clip((near - 0.10) / 0.75, 0, 1)
    return out


def tidy(I, n):  # numbers the corners in the order they are first used
    seen, first = np.unique(I.ravel(), return_index=True); order = seen[np.argsort(first)]; new = np.full(n, -1); new[order] = np.arange(len(order)); return new[I], order


def main():
    q = argparse.ArgumentParser(); q.add_argument('job', choices=['info', 'make']); q.add_argument('glb'); q.add_argument('out', nargs='?')
    q.add_argument('--pieces', default='', help='numbers from info, joined by commas; empty = all'); q.add_argument('--turn', type=float, default=0, help='degrees round the upright axis, so that it faces +z')
    q.add_argument('--height', type=float, default=1.75); q.add_argument('--fine', type=int, default=0, help='how often to cut every triangle into four, to make room for the bumps'); q.add_argument('--bump', type=float, default=1.0); q.add_argument('--from', dest='low', type=float, default=0, help='drop everything below this part of the height (an old base)')
    a = q.parse_args(); g = Glb(a.glb); S = g.pieces()
    if a.job == 'info':
        print('uses', g.doc.get('extensionsUsed'), '\nasset', json.dumps(g.doc.get('asset')))
        for i, s in enumerate(S): print(i, s['name'], len(s['I']), 'triangles', 'min', s['P'].min(0).round(3), 'max', s['P'].max(0).round(3), 'material', s['mat'], 'uv' if s['UV'] is not None else 'no uv')
        for i, m in enumerate(g.doc.get('materials', [])): print('material', i, m.get('name'), [k for k in ('normalTexture', 'occlusionTexture') if k in m], list(m.get('pbrMetallicRoughness', {})), list(m.get('extensions', {})))
        for i, m in enumerate(g.doc.get('images', [])): b = g.view(m['bufferView'])[0]; print('image', i, m.get('name'), Image.open(io.BytesIO(b)).size, round(len(b) / 1e6, 1), 'MB')
        return
    use = [S[int(k)] for k in a.pieces.split(',')] if a.pieces else S; lo, hi = np.min([s['P'].min(0) for s in use], 0), np.max([s['P'].max(0) for s in use], 0); k = a.height / (hi[1] - lo[1]); t = np.radians(a.turn); R = np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]])
    mid = (lo + hi) / 2; mid[1] = lo[1]; PP, NN, SS, II, base = [], [], [], [], 0
    for s in use:
        P = (s['P'] - mid) * k @ R.T; I = s['I']; UV = s['UV'] if s['UV'] is not None else np.zeros((len(P), 2)); N = unit(s['N'] @ R.T) if s['N'] is not None else smooth_normals(P, I); N = np.nan_to_num(N)
        for _ in range(a.fine): P, N, UV, I = finer(P, N, UV, I)
        if a.low: I = I[(P[I][:, :, 1].max(1) > a.low * a.height)]
        m = g.doc['materials'][s['mat']] if s['mat'] is not None else {}; dark = np.ones(len(P)); 
        # the scale of the texture on the statue decides how soft the pictures must be
        e1, e2, u1, u2 = P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]], UV[I[:, 1]] - UV[I[:, 0]], UV[I[:, 2]] - UV[I[:, 0]]; det = u1[:, 0] * u2[:, 1] - u2[:, 0] * u1[:, 1]
        per = np.sqrt(np.abs(np.linalg.norm(np.cross(e1, e2), axis=1).sum() / max(np.abs(det).sum(), 1e-9))); side = int(per * 1.6 / np.median(np.linalg.norm(e1, axis=1)))
        nm = g.picture(m.get('normalTexture'))
        if nm is not None and a.bump:
            T = np.zeros_like(P); B = np.zeros_like(P); d = np.where(np.abs(det) < 1e-14, 1e-14, det)[:, None]; t1, b1 = (e1 * u2[:, 1:] - e2 * u1[:, 1:]) / d, (e2 * u1[:, :1] - e1 * u2[:, :1]) / d
            for c in range(3): np.add.at(T, I[:, c], unit(t1)); np.add.at(B, I[:, c], unit(b1))
            T = unit(T - N * (T * N).sum(1, keepdims=True)); B = unit(B - N * (B * N).sum(1, keepdims=True)); v = sample(shrink(nm, side), UV) * 2 - 1; N = unit(T * v[:, :1] * a.bump - B * v[:, 1:2] * a.bump + N * np.maximum(v[:, 2:], 0.2))
        ao = g.picture(m.get('occlusionTexture'))
        if ao is not None: dark = np.clip(sample(shrink(ao, side), UV)[:, 0], 0, 1)
        dark = dark * shade(P, N, I, 0.075 * a.height / 1.75); PP.append(P); NN.append(N); SS.append(dark); II.append(I + base); base += len(P); print(s['name'], len(I), 'triangles, picture side', side, 'normal map' if nm is not None else '', 'shadow map' if ao is not None else '', 'shade', np.percentile(dark, [5, 50, 95]).round(2))
    P, N, D, I = np.concatenate(PP), np.concatenate(NN), np.concatenate(SS), np.concatenate(II)
    _, first, same = np.unique(np.round(P / a.height * 4e4).astype(np.int64), axis=0, return_index=True, return_inverse=True); same = same.ravel()  # the seams of the pictures are not needed any more
    n = np.zeros((len(first), 3)); d = np.zeros(len(first)); np.add.at(n, same, N); np.add.at(d, same, D); P, N, D, I = P[first], unit(n), d / np.bincount(same), same[I]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0])]
    lo5, hi9 = np.percentile(D, [3, 80]); D = np.clip(0.12 + 0.88 * (D - lo5) / max(hi9 - lo5, 0.05), 0, 1)  # use the whole range from deep fold to open surface
    I, order = tidy(I, len(P)); P, N, D = P[order], N[order], D[order]
    lo, size = P.min(0), np.ptp(P, 0).max(); q16 = np.round((P - lo) / size * 65535).astype('<u2'); n8 = np.round(N * 127).astype('i1'); d8 = np.round(D * 255).astype('u1')
    head = json.dumps(dict(n=len(P), m=len(I) * 3, lo=lo.round(5).tolist(), size=round(float(size), 5))); blob = q16.T.tobytes() + n8.T.tobytes() + d8.tobytes() + (I.astype('<u2') if len(P) < 65536 else I.astype('<u4')).tobytes()
    open(a.out, 'w').write(f'// Made by tools/statue.py from {a.glb.split("/")[-1]}; do not edit by hand\nexport default {{ ...{head}, data: "{base64.b64encode(blob).decode()}" }};\n'); print(a.out, len(P), 'corners', len(I), 'triangles', round(len(blob) * 4 / 3 / 1e6, 2), 'MB')


main()
