// Baja las fotos de Unsplash a public/img (se corre una sola vez: npm run fotos)
import { mkdir, writeFile, access } from 'node:fs/promises';

const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?q=75&w=${w}&auto=format&fit=crop&fm=jpg`;
const fotos = {
  'productos/oversized-heavy-hoodie.jpg': '1556905055-8f358a7a47b2',
  'productos/cargo-tech-pant.jpg': '1624378439575-d8705ad7ae80',
  'productos/graphic-tee-chaos.jpg': '1583743814966-8936f5b7be1a',
  'productos/cyber-puffer-jacket.jpg': '1605908502724-9093a79a1b39',
  'productos/crop-top-technical.jpg': '1515886657613-9f3515b0c78f',
  'productos/wide-leg-denim-90s.jpg': '1541099649105-f69ad21f3246',
  'productos/oversized-blazer.jpg': '1591047139829-d91aecb6caea',
  'productos/biker-shorts-core.jpg': '1506629082955-511b1aa562c8',
  'productos/mini-hoodie-essentials.jpg': '1503944583220-79d8926ad5e2',
  'productos/kids-jogger-fleece.jpg': '1519457431-44ccd64a579b',
  'productos/tactical-sneakers.jpg': '1552346154-21d32810aba3',
  'productos/bucket-hat-nylon.jpg': '1622445275463-afa2ab738c34',
  'guia/superior.jpg': '1618354691373-d851c5c3a990',
  'guia/calzado.jpg': '1560769629-975ec94e6a86',
  'portada.jpg': '1617127365659-c47fa864d8bc',
};

await mkdir('public/img/productos', { recursive: true });
await mkdir('public/img/guia', { recursive: true });
for (const [archivo, id] of Object.entries(fotos)) {
  const destino = `public/img/${archivo}`;
  try { await access(destino); console.log('ya está', archivo); continue; } catch {}
  const r = await fetch(U(id, archivo.startsWith('guia') ? 800 : 1200));
  if (!r.ok) { console.error('ERROR', archivo, r.status); continue; }
  await writeFile(destino, Buffer.from(await r.arrayBuffer()));
  console.log('ok', archivo);
}
