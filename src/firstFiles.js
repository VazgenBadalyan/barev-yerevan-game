// What a phone needs before it can start building the city: everybody is shaped
// after Aram, and signs and distant trees are painted from these pictures. The
// page asks for them together with the game itself, see web/load.js.
export const firstNames = ['aram', 'plane-tree2', 'lombardy-poplar2', 'norway-spruce2', 'sugar-maple2', 'shops', 'dining', 'ararat']
export const firstFiles = firstNames.map((name) =>
  /^(shops|dining)$/.test(name) ? 'textures/' + name + '.png' : name === 'ararat' ? 'textures/ararat.jpg' : 'models/' + name + '.glb',
)
